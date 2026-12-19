"""Processo isolado que executa o Wan2.1 em CPU. Fala com o servidor por linhas '@@{json}'."""
import gc, json, os, sys, time

def ev(**k):
    print("@@" + json.dumps(k), flush=True)

def main():
    p = json.loads(sys.argv[1])
    import torch
    torch.set_num_threads(os.cpu_count() or 4)
    from diffusers import AutoencoderKLWan, WanPipeline
    t0 = time.time()
    modelo, W, H, F = p["modelo"], p["largura"], p["altura"], p["quadros"]
    passos, guia = p["passos"], p["guia"]
    bf16 = "amx" in open("/proc/cpuinfo").read()  # CPU com suporte nativo a bf16
    dt = torch.bfloat16 if bf16 else torch.float32
    ev(t="log", msg=f"dtype={'bfloat16' if bf16 else 'float32'} threads={torch.get_num_threads()}")

    # Etapa 1: só o codificador de texto (UMT5-XXL), depois liberado.
    pipe = WanPipeline.from_pretrained(modelo, torch_dtype=torch.bfloat16, transformer=None, vae=None)
    with torch.no_grad():
        pe, ne = pipe.encode_prompt(prompt=p["prompt"], negative_prompt=p.get("negativo") or None,
                                    do_classifier_free_guidance=True, device="cpu")
    pe, ne = pe.to(dt), ne.to(dt)
    del pipe; gc.collect()
    t_txt = time.time() - t0
    ev(t="log", msg=f"texto codificado em {t_txt:.0f}s")

    # Etapa 2: transformer + VAE.
    vae = AutoencoderKLWan.from_pretrained(modelo, subfolder="vae", torch_dtype=torch.float32)
    pipe = WanPipeline.from_pretrained(modelo, vae=vae, torch_dtype=dt, text_encoder=None, tokenizer=None)
    pipe.set_progress_bar_config(disable=True)
    t1 = time.time()
    marcas = []
    def cb(_p, i, _t, kw):
        marcas.append(time.time()); ev(t="passo", i=i + 1, n=passos); return kw
    gen = torch.Generator("cpu").manual_seed(p["semente"])
    out = pipe(prompt_embeds=pe, negative_prompt_embeds=ne, height=H, width=W, num_frames=F,
               num_inference_steps=passos, guidance_scale=guia, generator=gen,
               callback_on_step_end=cb, output_type="np").frames[0]
    t2 = time.time()
    import numpy as np, subprocess
    q = (np.clip(out, 0, 1) * 255).astype("uint8")
    f, h, w, _ = q.shape
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-r", "16",
                    "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", p["saida"]], input=q.tobytes(), check=True)
    ev(t="fim", metricas={"segundos_total": round(time.time() - t0, 1), "segundos_texto": round(t_txt, 1),
       "segundos_difusao": round(t2 - t1, 1), "segundos_por_passo": round((t2 - t1) / max(1, passos), 2),
       "dtype": str(dt), "threads": torch.get_num_threads(),
       "pico_ram_gb": round(__import__("resource").getrusage(__import__("resource").RUSAGE_SELF).ru_maxrss / 1e6, 1)})

try:
    main()
except Exception as e:  # noqa
    ev(t="erro", msg=f"{type(e).__name__}: {str(e)[:300]}")
    sys.exit(1)
