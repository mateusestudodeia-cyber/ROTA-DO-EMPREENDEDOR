"""Provedor local: Wan2.1 T2V 1.3B (Diffusers, Apache-2.0), 100% em CPU neste ambiente.

A geração roda em um subprocesso (wan_worker.py): cancelar = encerrar o processo,
e a RAM volta ao sistema quando ele termina.
"""
import json, subprocess, sys, os
from pathlib import Path
from .base import Capacidades, ErroProvedor, Cancelado
from .. import config

REPO = "Wan-AI/Wan2.1-T2V-1.3B-Diffusers"
WORKER = Path(__file__).with_name("wan_worker.py")

class Wan21Local:
    def pasta(self):
        return config.MODELOS / "wan21-t2v-1.3b"

    def capacidades(self):
        return Capacidades(
            id="wan21", nome="Wan2.1 T2V 1.3B (local, CPU)", licenca="Apache-2.0",
            resolucoes=[(256, 144, "256×144"), (320, 192, "320×192"), (416, 240, "416×240"),
                        (624, 352, "624×352 (muito lento em CPU)")],
            quadros=[9, 17, 25, 33], fps=16, aceita_imagem_referencia=False,
            progresso_real=True, download_gb=30.0, ram_minima_gb=14.0,
            notas=["Só texto→vídeo: este modelo não aceita imagem de referência.",
                   "Sem garantia de consistência entre cenas; cada vídeo é independente.",
                   "A resolução nativa do modelo é 832×480; abaixo disso a qualidade cai bastante.",
                   "O codificador de texto (UMT5-XXL) é carregado e liberado antes do vídeo, por causa da RAM."])

    def pronto(self):
        p = self.pasta()
        if not (p / "model_index.json").exists():
            return False, "pesos do modelo não baixados (use 'Baixar modelo')"
        if not (p / ".completo").exists():
            return False, "download incompleto; refaça 'Baixar modelo'"
        try:
            import torch, diffusers  # noqa
        except Exception:
            return False, "torch/diffusers não instalados no ambiente"
        return True, ""

    def baixar(self, log):
        from huggingface_hub import snapshot_download
        p = self.pasta(); p.mkdir(parents=True, exist_ok=True)
        log(f"baixando {REPO} (~{self.capacidades().download_gb} GB) para dentro do ambiente")
        snapshot_download(REPO, local_dir=str(p), max_workers=4,
                          ignore_patterns=["*.msgpack", "*.h5", "*.onnx"])
        (p / ".completo").write_text("ok")
        log("download concluído")

    def gerar(self, params, saida, progresso, log, cancelado):
        ok, motivo = self.pronto()
        if not ok:
            raise ErroProvedor(motivo)
        cmd = [sys.executable, str(WORKER), json.dumps({**params, "modelo": str(self.pasta()), "saida": saida})]
        proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)
        metricas, erro = {}, None
        try:
            for linha in proc.stdout:
                linha = linha.strip()
                if cancelado():
                    proc.kill(); raise Cancelado()
                if "@@" in linha:
                    ev = json.loads(linha[linha.index("@@") + 2:])
                    if ev["t"] == "passo": progresso(ev["i"], ev["n"])
                    elif ev["t"] == "fim": metricas = ev["metricas"]
                    elif ev["t"] == "erro": erro = ev["msg"]
                    elif ev["t"] == "log": log(ev["msg"])
                elif linha:
                    log(linha[:300])
            rc = proc.wait()
        finally:
            if proc.poll() is None:
                proc.kill()
        if cancelado():
            raise Cancelado()
        if rc != 0 or erro:
            raise ErroProvedor(erro or f"o processo do modelo terminou com código {rc}")
        return metricas
