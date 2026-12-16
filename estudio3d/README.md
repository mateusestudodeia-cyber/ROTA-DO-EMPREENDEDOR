# Estúdio 3D (só CPU)

Roteiro JSON → vídeo vertical 720x1280 com personagem 3D, emoções, gestos, câmera de cinema, cenário, voz e lip sync.
Roda sem GPU: o Three.js desenha no Chromium headless (SwiftShader), em cerca de 0,35 s por quadro por processo.
Um clipe de 15 s leva em torno de 75 s numa máquina de 4 núcleos.

## Instalar

```bash
bash motor/preparar_ambiente.sh   # voz Kokoro (uma vez por máquina)
bash estudio3d/instalar.sh        # three.js, three-vrm e o personagem de exemplo
```

## Usar

```bash
bash estudio3d/criar.sh estudio3d/roteiros/exemplo.json estudio3d/saidas/exemplo.mp4
```

## Roteiro

```json
{
  "fps": 24,
  "voz": "pf_dora",
  "cenario": "loja",
  "personagem": "personagem.vrm",
  "shots": [
    {"dur": 3.0, "camera": "plongee", "expr": "sad", "gesto": "nenhum", "fala": "Ninguém entrava na loja."},
    {"dur": 2.5, "camera": "travelling", "de": "geral", "ate": "close", "expr": "surprised", "gesto": "bracos_abertos"}
  ]
}
```

| Campo | Valores |
|---|---|
| `camera` | `geral`, `medio`, `close`, `plongee` (de cima), `contra_plongee` (de baixo), `travelling` (com `de` e `ate`) |
| `expr` | `neutral`, `happy`, `angry`, `sad`, `relaxed`, `surprised` |
| `gesto` | `nenhum`, `acenar`, `apontar`, `bracos_abertos`, `bracos_cruzados` |
| `cenario` | `estudio` (fundo em degradê), `loja` (prateleiras e luminárias), `rua` (fachada à noite) |
| `voz` | vozes pt-br do Kokoro: `pf_dora`, `pm_alex`, `pm_santa` |
| `personagem` | qualquer arquivo `.vrm` dentro de `public/` (por exemplo, `personagens/joao.vrm`) |

A duração de um plano cresce sozinha se a fala não couber nele. Sem `fala`, o plano fica mudo.

## Como funciona (uma linguagem por etapa)

| Etapa | Arquivo | Linguagem |
|---|---|---|
| Voz e envelope da boca por quadro | `narrar.py` | Python (Kokoro ONNX, NumPy) |
| Validação e tempos dos planos | `planejar.py` | Python |
| Cena, luz, câmera, expressões, gestos | `public/estudio.js` | JavaScript (Three.js, three-vrm) |
| Captura quadro a quadro para o ffmpeg | `renderizar.js` | Node.js (Playwright) |
| Orquestração, render paralelo, gradação quente | `criar.sh` | Bash + filtros do ffmpeg |

## Personagens novos

Qualquer modelo VRM funciona: as expressões e o lip sync usam os presets padrão do formato.
O VRoid Studio (gratuito) cria personagens VRM com roupa, cabelo e rosto sob medida.
Ponha o arquivo em `public/personagens/` e aponte `"personagem"` para ele.

O personagem de exemplo vem do repositório pixiv/three-vrm (licença MIT), baixado por `instalar.sh`.

## Limites conhecidos

- O visual é 3D estilizado (anime/toon), não fotorrealista nem no nível de um estúdio como a Pixar. A qualidade depende do modelo VRM.
- O lip sync segue o volume da voz (abre e fecha a boca), não os fonemas.
- Os gestos são poses procedurais de braço. Não há animação de corpo inteiro (andar, sentar).
- Os cenários são montados com primitivas 3D, sem texturas fotográficas.
