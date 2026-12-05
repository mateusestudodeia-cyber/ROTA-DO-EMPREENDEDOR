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
