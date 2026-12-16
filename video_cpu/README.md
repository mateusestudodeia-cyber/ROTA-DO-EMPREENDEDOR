# Vídeo por IA, 100% local e só CPU

App em Python (Hugging Face diffusers + Flask): você escreve um prompt e recebe um MP4. Não usa GPU, API nem créditos.
Modelo padrão: `damo-vilab/text-to-video-ms-1.7b` (troque com a variável `MODELO_VIDEO`).

## Instalar

```bash
cd video_cpu
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
```

O PyTorch vem do PyPI. O índice só de CPU (`download.pytorch.org`) é menor, mas está bloqueado na rede da nuvem deste projeto.

## Usar

```bash
.venv/bin/python app.py                                    # página em http://127.0.0.1:5000
.venv/bin/python gerar.py "a cute cartoon fox dancing in the rain" saidas/raposa.mp4 --quadros 16 --passos 25 --tamanho 256
```

Escreva o prompt em inglês, porque o modelo foi treinado assim.

## Desempenho medido (4 núcleos, 16 GB de RAM, sem GPU)

| Quadros | Tamanho | Passos | Tempo | Vídeo |
|---|---|---|---|---|
| 16 | 256x256 | 25 | 783 s (13 min) | 2 s a 8 fps |

A geração usa cerca de 9 GB de RAM. O primeiro uso baixa uns 3,5 GB de pesos do Hugging Face.

## Limites

- Baixa resolução, pouco movimento e rostos deformados. Este modelo às vezes também deixa uma textura de marca d'água.
- Não chega ao nível Pixar. Para isso, veja `estudio3d/` (render 3D controlado) ou um modelo maior numa GPU.
