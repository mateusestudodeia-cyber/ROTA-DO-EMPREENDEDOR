# GUIA COMPLETO — tour em vídeo para imóveis de temporada
Documento para o Claude do navegador (extensão do Chrome) e para o Mateus. Tudo gratuito.
Este arquivo é autossuficiente: os scripts estão no final (Anexos A e B).

## 0. Regras que valem sempre
1. Preço: R$ 100 (até 10 fotos, 20–30 s, 1 ajuste), R$ 120 (até 15 fotos, 25–35 s, 1 ajuste),
   R$ 150 (até 18 fotos, 30–40 s, vertical+horizontal, 2 ajustes). Nunca fora de R$ 100–150.
2. Dizer sempre a verdade: "vídeo gerado por IA a partir das fotos do imóvel", nunca "filmagem".
3. Não enviar mensagem sem o Mateus aprovar o texto. Um dono por vez; sem envio em massa;
   um único lembrete; "não" é "não".
4. Não baixar nem usar fotos antes do "pode" do dono por mensagem.
5. Pix: quando o cliente disser que pagou, pedir ao Mateus para conferir no banco. Só produzir
   o vídeo completo depois que o Mateus escrever "caiu".
6. Não prometer prazo sem o Mateus confirmar. Não prometer aumento de reservas.
7. Não inventar cômodo, móvel, porta ou passagem. Entre cômodos, usar corte, não "passagem gerada".
8. Não entregar arquivo com marca d'água.
9. Chave Pix do Mateus: 9c9bf8d1-1277-466a-b061-6419a89c22e0 (chave aleatória).

## 1. Sites que serão usados
| Para quê | Site |
|---|---|
| Pesquisar imóveis (referência manual) | https://www.airbnb.com.br (só ler; abordar por canal público do negócio quando houver) |
| Contato comercial do negócio | Instagram do negócio, site oficial, e-mail/WhatsApp publicado |
| Gerar movimento com IA (opcional) | https://huggingface.co/spaces/Saravutw/WAN2.2_I2V_LIGHTNING_4-8step_custom (ou outro Space "Wan 2.2 image-to-video" em https://huggingface.co/spaces) |
| Música com licença comercial | https://pixabay.com/music/ ; YouTube Audio Library (studio.youtube.com → Biblioteca de áudio). Conferir a licença de cada faixa e guardar o comprovante |

## 2. Preparar o computador (uma vez)
- Instalar FFmpeg: Windows `winget install ffmpeg`; Mac `brew install ffmpeg`; Linux `sudo apt install ffmpeg`.
- Instalar Python 3 (python.org). Conferir: `ffmpeg -version` e `python --version`.
- Criar a pasta `tour-imoveis/` e salvar nela os dois scripts dos Anexos A e B
  (`foto_para_clip.py` e `montar_tour.py`).
- Para cada cliente, criar `clientes/<imovel>/fotos/`, `clientes/<imovel>/clipes/`, `clientes/<imovel>/final/`.

## 3. Fluxo passo a passo

### Fase 1 — Achar e abordar (nada é baixado)
1. Abrir o link do imóvel/perfil que o Mateus indicar. Ler só o público: tipo, destaque visual real
   (piscina, varanda, vista, área gourmet), nº de fotos.
2. Dar nota de viabilidade 0–10 (fotos suficientes e variadas?).
3. Achar o canal comercial público do negócio (site, Instagram, e-mail). Preferir isso ao chat do Airbnb.
4. Escrever a mensagem e mostrar ao Mateus. Só ele envia (ou aprova o envio, um por vez).

Mensagem-base:
"Oi, [nome]! Vi [destaque real do imóvel] e achei que daria uma ótima cena. Eu transformo fotos de imóveis em vídeos curtos que parecem um passeio, com movimento de câmera e música. Se você me mandar ou autorizar o uso de uma foto, posso preparar uma amostra de 6 segundos sem compromisso. Se gostar, o vídeo completo fica em R$ [100, 120 ou 150] e é entregue sem marca d'água."

### Fase 2 — Amostra de 6 s (só depois do "pode" do dono)
1. Preferir que o dono mande as fotos originais. Se for baixar do anúncio, só as desse imóvel,
   uma a uma, depois do "pode", salvando em `clientes/<imovel>/fotos/`.
2. Escolher 2 fotos: uma de entrada/sala e um destaque (piscina, vista).
3. Gerar os clipes (Seção 4), montar 6 s (Seção 5) e enviar ao dono.

### Fase 3 — Fechar e receber
1. Se ele gostar, confirmar por mensagem: o que será entregue, valor exato, prazo (confirmado pelo Mateus),
   e que ele pode autorizar o uso das fotos. Pedir o "ok".
2. Passar a chave Pix e pedir o comprovante.
3. Quando ele disser que pagou: avisar o Mateus ("Confira se o Pix de R$ X de [cliente] caiu").
4. Só depois do "caiu" do Mateus, produzir o completo.

### Fase 4 — Produzir o vídeo completo
1. Plano de cenas (tabela: foto, ambiente, movimento, duração, velocidade, risco). Mostrar ao Mateus.
2. Para cada foto, gerar um clipe de 5 s (Seção 4).
3. Montar com rampa de velocidade e música (Seção 5).
4. Conferir quadros do início, meio e fim contra as fotos. Se deformar: movimento menor, outra foto ou corte.
5. Exportar MP4 H.264 + AAC, 1080×1920, sem marca d'água. Verificar duração, áudio, marca d'água.
6. Enviar ao dono com o texto: "Vídeo gerado por IA a partir das fotos do seu imóvel." 1 ajuste incluso.
7. Portfólio: só se o dono autorizar. Registrar tempo, custo, ajustes e valor recebido.
8. Passar ao próximo dono.

## 4. Gerar clipes
**Opção A (padrão, sem internet, sem fila): script `foto_para_clip.py`**
`python foto_para_clip.py clientes/casa1/fotos/01.jpg clientes/casa1/clipes/01.mp4 avanco 5`
Movimentos: `avanco`, `recuo`, `esquerda`, `direita`. Mantém a geometria; é zoom/deslize na foto.

**Opção B (mais movimento, opcional): Wan 2.2 no Hugging Face**
1. Abrir o Space acima, subir UMA foto autorizada, escolher 5 s.
2. Colar o prompt de movimento e o prompt negativo (Anexo C). Gerar e baixar o clipe MP4.
3. Salvar em `clientes/<imovel>/clipes/`. Se a fila/cota gratuita acabar, usar a Opção A.
4. Só dentro do mesmo cômodo. Conferir deformações antes de usar.

## 5. Montar o vídeo
1. Criar `plano.json` (exemplo no Anexo B) com a lista de clipes e os trechos de velocidade.
2. Rodar: `python montar_tour.py plano.json clientes/<imovel>/final/tour.mp4`
3. Velocidades de partida: passagem 1,4–1,8×; destaque 0,8–1×. Ajustar vendo o resultado.
4. Cortes na batida da música (≈100 BPM: 0,6 s por batida).
5. Verificar: `ffprobe tour.mp4` (1080×1920, h264+aac, duração dentro do pacote).

## Anexo A — foto_para_clip.py
```python
#!/usr/bin/env python3
"""Foto -> clip de 5 s com movimento de câmera (grátis, local, sem marca d'água).
Uso: foto_para_clip.py foto.jpg saida.mp4 [avanco|recuo|esquerda|direita] [seg=5]
Movimento só de zoom/pan sobre a foto: preserva geometria, não inventa ambiente."""
import subprocess, sys
foto, saida = sys.argv[1], sys.argv[2]
mov = sys.argv[3] if len(sys.argv) > 3 else "avanco"
seg = float(sys.argv[4]) if len(sys.argv) > 4 else 5
fps, n = 30, int(float(seg) * 30)
W, H = 1080, 1920
# trabalha em 2x para suavidade; ease in/out via (1-cos)/2
t = f"(1-cos(PI*on/{n}))/2"
z = {"avanco": f"1.0+0.18*{t}", "recuo": f"1.18-0.18*{t}",
     "esquerda": "1.15", "direita": "1.15"}[mov]
x = {"esquerda": f"(iw-iw/zoom)*(1-{t})", "direita": f"(iw-iw/zoom)*{t}"}.get(mov, "iw/2-(iw/zoom/2)")
vf = (f"scale=-2:{H*2},crop={W*2}:{H*2},"
      f"zoompan=z='{z}':x='{x}':y='ih/2-(ih/zoom/2)':d={n}:s={W}x{H}:fps={fps},format=yuv420p")
subprocess.run(["ffmpeg","-loglevel","error","-y","-i",foto,"-vf",vf,"-t",str(seg),
                "-c:v","libx264","-crf","16",saida], check=True)
print("ok", saida)
```

## Anexo B — montar_tour.py
```python
#!/usr/bin/env python3
"""Monta o tour a partir de clips gerados por IA + plano JSON (speed ramp, trilha).
Uso: montar_tour.py plano.json saida.mp4
plano.json: {"musica": "trilha.mp3"|null, "fade_audio": 1.0, "largura":1080, "altura":1920,
  "clips":[{"arquivo":"c1.mp4","trechos":[{"ini":0,"fim":1.2,"vel":1.6},{"ini":1.2,"fim":2.6,"vel":1.1}]}]}
"""
import json, subprocess, sys, tempfile, pathlib

def run(cmd):
    subprocess.run(cmd, check=True)

def main(plano_path, saida):
    p = json.load(open(plano_path))
    w, h = p.get("largura", 1080), p.get("altura", 1920)
    base = pathlib.Path(plano_path).parent
    tmp = pathlib.Path(tempfile.mkdtemp())
    partes = []
    for i, c in enumerate(p["clips"]):
        for j, t in enumerate(c["trechos"]):
            out = tmp / f"{i:02d}_{j}.mp4"
            vf = (f"scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},"
                  f"setpts=(PTS-STARTPTS)/{t['vel']},fps=30,format=yuv420p")
            run(["ffmpeg","-loglevel","error","-y","-ss",str(t["ini"]),"-to",str(t["fim"]),
                 "-i",str(base / c["arquivo"]),"-an","-vf",vf,
                 "-c:v","libx264","-crf","16",str(out)])
            partes.append(out)
    lista = tmp / "lista.txt"
    lista.write_text("".join(f"file '{x}'\n" for x in partes))
    video = tmp / "video.mp4"
    run(["ffmpeg","-loglevel","error","-y","-f","concat","-safe","0","-i",str(lista),"-c","copy",str(video)])
    dur = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration",
          "-of","csv=p=0",str(video)]).decode())
    cmd = ["ffmpeg","-loglevel","error","-y","-i",str(video)]
    if p.get("musica"):
        f = p.get("fade_audio", 1.0)
        cmd += ["-i",str(base / p["musica"]),"-t",f"{dur:.3f}",
                "-af",f"afade=t=out:st={max(dur-f,0):.3f}:d={f}","-c:a","aac","-b:a","192k"]
    cmd += ["-c:v","libx264","-crf","18","-pix_fmt","yuv420p","-movflags","+faststart",saida]
    run(cmd)
    print(f"ok: {saida} ({dur:.1f}s)")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
```
Exemplo de plano.json:
```json
{"musica":"trilha.mp3","clips":[
 {"arquivo":"clipes/01.mp4","trechos":[{"ini":0,"fim":1.2,"vel":1.6},{"ini":1.2,"fim":2.6,"vel":1.1}]},
 {"arquivo":"clipes/07.mp4","trechos":[{"ini":0,"fim":0.6,"vel":1.2},{"ini":0.6,"fim":3.4,"vel":0.8}]}
]}
```
Os caminhos em "arquivo" e "musica" são relativos à pasta do plano.json.

## Anexo C — prompts do Wan 2.2
# Wan 2.2 (Space gratuito do Hugging Face) — kit de prompts para imagem→vídeo
Uso: abrir um Space "Wan 2.2 image-to-video" em huggingface.co/spaces, subir 1 foto (autorizada),
colar o prompt, 5 s, ~16 fps. Baixar o clipe e salvar em clientes/<imovel>/clipes/.
Só mexer dentro do MESMO cômodo. Entre cômodos: corte na batida (nunca "passagem" gerada).

## Prompt negativo (sempre)
new objects, extra furniture, changed layout, warped walls, bent doors, melted windows,
people, text, watermark, flicker, blur, low quality, distorted perspective

## Prompts (inglês)
- Avanço (sala, entrada): "Slow steady forward camera movement into the room, like a gimbal
  real-estate walkthrough. Preserve the layout, perspective, furniture, doors and windows
  exactly as in the photo. Do not reveal areas not visible in the image. Do not add objects."
- Lateral (bancada, varanda): "Slow smooth lateral camera slide to the right, steady gimbal,
  realistic real-estate tour. Keep all furniture, walls and windows unchanged."
- Aproximação lenta (vista, piscina): "Very slow gentle push-in toward the view, stable
  cinematic real-estate shot. Water and leaves move naturally. Keep geometry unchanged."

## Conferir cada clipe (início, meio, fim) contra a foto
Móvel que some/aparece? Parede torta? Porta/janela mudou? → regenerar com movimento menor,
ou trocar por foto_para_clip.py, ou corte.

## Depois
Montar com montar_tour.py (rampa de velocidade, música). Não entregar nada com marca d'água.

