"""Medição do ambiente e estimativa de tempo. Estimativas são rotuladas como tais."""
import json, os, shutil, time
from . import config

def sistema():
    mem = {}
    for l in open("/proc/meminfo"):
        k, v = l.split(":"); mem[k] = int(v.split()[0]) / 1048576
    cpu = next((l.split(":")[1].strip() for l in open("/proc/cpuinfo") if l.startswith("model name")), "?")
    flags = next((l for l in open("/proc/cpuinfo") if l.startswith("flags")), "")
    config.garantir_pastas()
    du = shutil.disk_usage(config.DADOS)
    return {"cpu": cpu, "nucleos": os.cpu_count(), "ram_total_gb": round(mem["MemTotal"], 1),
            "ram_livre_gb": round(mem["MemAvailable"], 1), "disco_livre_gb": round(du.free / 1e9, 1),
            "gpu": os.path.exists("/dev/nvidia0") or shutil.which("nvidia-smi") is not None,
            "bf16_nativo": "amx_bf16" in flags or "avx512_bf16" in flags,
            "ffmpeg": shutil.which("ffmpeg") is not None}

def _calib():
    p = config.DADOS / "calibracao.json"
    return json.loads(p.read_text()) if p.exists() else {}

def registrar_medicao(tokens, segundos_por_passo):
    """Chamado após cada geração real: guarda segundos por (token·passo)."""
    c = _calib()
    c["s_por_token_passo"] = segundos_por_passo / max(1, tokens)
    c["n"] = c.get("n", 0) + 1
    (config.DADOS / "calibracao.json").write_text(json.dumps(c))

def tokens(largura, altura, quadros):
    return ((quadros - 1) // 4 + 1) * (altura // 16) * (largura // 16)

def estimar(largura, altura, quadros, passos):
    tk = tokens(largura, altura, quadros)
    c = _calib()
    if "s_por_token_passo" in c:   # base: medição real anterior (escala linear; atenção cresce mais, então é piso)
        seg = tk * passos * c["s_por_token_passo"]
        base = f"extrapolado de {c['n']} geração(ões) real(is) neste ambiente (subestima em tamanhos maiores)"
    else:
        # teórico: 1,3B params, 2 passagens por passo (guia), ~35% de eficiência sobre ~0,6 TFLOP/s assumidos
        flops = 2 * 1.3e9 * tk * 2 * passos + 4 * tk * tk * 1536 * 30 * 2 * passos
        seg = flops / (0.6e12 * 0.35)
        base = "estimativa TEÓRICA, sem medição real ainda; pode errar por fator 2–4x"
    seg += 120  # codificação do texto + carga dos modelos (chute; substituído pela medição)
    return {"tokens": tk, "segundos": round(seg), "base": base, "pesado": seg > 1800}
