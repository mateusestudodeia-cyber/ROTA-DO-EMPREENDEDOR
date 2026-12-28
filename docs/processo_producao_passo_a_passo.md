# Rota do Empreendedor: processo de produção, passo a passo

Documento para avaliar se uma ferramenta de IA (ex.: Google AI Pro) consegue executar o processo completo.
Cada etapa diz o que entra, o que sai e qual ferramenta é usada. Os comandos são do projeto local; uma IA
sem acesso a um computador com esses programas só consegue fazer as etapas de texto (1, 2 e 10).

## Visão geral

Um episódio nasce de uma ideia e termina em quatro partes verticais e um vídeo completo, agendados em
YouTube, TikTok e Facebook. O trabalho tem três tipos de etapa:

- **Texto:** roteiro, revisão, títulos, descrições, calendário (pode ser feito por um modelo de texto).
- **Áudio:** narração em voz sintética, música e efeitos sonoros.
- **Vídeo:** renderização de cenas em 2D/3D, mixagem, cortes verticais, miniatura e agendamento.

Calendário fixo: YouTube seg/qua/sex às 18:00 (horário de São Paulo). As partes vão ao TikTok e ao Facebook
no mesmo dia, às 12:00 e às 18:00. Episódios de seg e qua têm 4 partes; o de sex, 6.

---

## Etapa 1: escolher o tema e definir o episódio

**Entrada:** uma ideia (um problema de empreendedor, uma história do personagem Carlos).
**Saída:** uma ficha curta com: premissa, o que o Carlos quer, o que o impede, o que perde se falhar,
o conceito de empreendedorismo tratado, a pergunta do episódio e a virada.

Regra: o tema não pode repetir um episódio anterior. Antes de escolher, conferir os episódios já feitos
em `episodios/`.

**Ferramenta:** texto. Pode ser feito por qualquer modelo de linguagem.

## Etapa 2: escrever o roteiro

**Entrada:** a ficha da etapa 1.
**Saída:** `episodios/epNN/roteiro.md`, com 12 a 13 cenas. Cada cena tem: visual, texto na tela, valor
emocional, emoção, transição, edição e a narração.

Regras de escrita:
- Narração entre 1.200 e 2.000 palavras; o dono quer ~1.700–1.800 para episódios de ~10 min.
- Frases com até 15 palavras (frases longas são divididas).
- Marcações de pausa no texto: `[PAUSA CURTA]`, `[PAUSA LONGA]`, `[PAUSA DRAMÁTICA]`. No máximo 3 pausas dramáticas.
- Pelo menos uma pergunta a cada 90 segundos de narração; nunca mais de 90 s sem pergunta ou virada.
- Conceito de empreendedorismo dito como regra geral, com aviso de que não é consultoria.
- Personagens, empresas e valores são fictícios; isso vai na descrição.

**Ferramenta:** texto. A revisão final pode usar as skills de roteiro do projeto.

## Etapa 3: validar o roteiro

Dois scripts de checagem:

1. `motor/nota_roteiro.py episodios/epNN/roteiro.md`: dá nota de 0 a 100. Só passa com nota ≥ 85
   (na prática, 90). Abaixo disso, reescrever e repetir.
2. `motor/qa_roteiro.py episodios/epNN/roteiro.md`: confere número de palavras, pausas, perguntas e
   frases longas. Falha bloqueia; aviso não bloqueia.

**Ferramenta:** Python 3 com o projeto local. Sem o computador, a checagem é feita manualmente por
contagem de palavras e de frases.

## Etapa 4: narrar

**Comando:** `.venv/bin/python motor/narrar_ep.py epNN`
**Entrada:** o roteiro. **Saída:** o áudio da narração, com voz sintética em português (voz Piper "cadu"),
um tom por personagem quando houver.

Ritmo: narrador rápido (velocidade ~1.08), pausas de 0,3 s (curta), 0,5 s (longa) e 0,9 s (dramática).

**Ferramenta:** Piper (TTS local). Precisa do modelo de voz em `modelos/`.

## Etapa 5: montar a cena de cada plano

**Comando:** `node cerebro/longo.js epNN`
**Entrada:** o roteiro e o áudio. **Saída:** `plano.json` (lista de planos com duração) e `cenas.js`
(descrição de cada cena para o renderizador).

Regras visuais (guia do canal, `cerebro/` e a skill `estilo-rota`):
- Personagem de palito 2D sobre cenário 3D.
- Infográficos na grade azul; legenda em fonte Anton, cor por emoção.
- Curvas de movimento tipo bézier; corte seco a cada ~2,1 s.
- Enquadramentos: geral, médio, close. Nunca usar uma figura errada (pai, banco etc.).
- Antes de montar, olhar `cerebro/biblioteca_visual/*.jpg`. Antes de entregar, rodar `bash cerebro/conferir.sh <slug>`.

**Ferramenta:** Node.js com o projeto local.

## Etapa 6: renderizar o vídeo

1. `node motor/render.js epNN --cues`: gera as marcações de som (efeitos e cortes).
2. `node motor/render.js epNN`: renderiza o vídeo. Leva cerca de **70 minutos** de CPU por episódio de ~7 min.
   Saída: `build/video.mp4` (~1,9 GB).

**Ferramenta:** Node.js, navegador headless (Chromium) e ffmpeg. Esta é a etapa mais pesada; não roda em
computador comum sem muita memória e tempo.

## Etapa 7: mixar o áudio

**Comando:** `.venv/bin/python motor/mixar_ep.py epNN`
**Entrada:** narração, música e efeitos. **Saída:** `build/mix.wav`.

Música é escolhida pela emoção de cada cena (biblioteca em `musica/`). Efeitos em `sfx/`.

## Etapa 8: finalizar o vídeo completo

**Comando:** `bash motor/finalizar.sh epNN`
**Saída:** `episodios/epNN/epNN.mp4` (1080p, H.264, crf 18; áudio normalizado em −14 LUFS).

Para subir ao Buffer e ao YouTube, gerar a versão leve (720p, até 100 MB):

```
ffmpeg -loglevel error -y -i episodios/epNN/epNN.mp4 -vf scale=1280:720 -c:v libx264 -preset veryfast -crf 30 -maxrate 1200k -bufsize 2400k -c:a aac -b:a 128k episodios/epNN/epNN_web.mp4
```

## Etapa 9: cortar em partes verticais

1. `.venv/bin/python motor/cortes.py epNN N 180`: gera `cortes.json` com N partes de até 180 s, cortadas
   em pontos naturais (fim de cena). O alvo é 4 partes para episódios de seg/qua e 6 para sex.
2. `.venv/bin/python motor/vertical.py epNN i`: uma vez para cada parte `i`. Gera o vídeo vertical 9:16
   com legenda. (Hoje cada chamada regenera todas as partes, por isso é lento.)
3. `.venv/bin/python motor/qa_partes.py`: confere duração e formato. Regra: partes com mais de 90 s vão
   ao Facebook como post comum, não como Reel.
4. `.venv/bin/python motor/qa_video.py`: transcreve o áudio e confere legendas (precisa do whisper-cli).

## Etapa 10: título, descrição, tags e miniatura

- `episodios/epNN/publicacao.json`: título, títulos alternativos, descrição (com aviso de ficção e a
  frase "Novo episódio toda segunda, quarta e sexta"), palavra-chave, tags, categoria 27 (Educação),
  horário de agendamento e privacidade "private" até a publicação.
- Miniatura: `node motor/thumb.js epNN` gera `thumb.png` e `thumb_mini.jpg`. Precisa de uma entrada
  `epNN:` em `motor/thumb.js`.

**Ferramenta:** texto para os títulos; Node.js para a miniatura.

## Etapa 11: subir os arquivos

- **Buffer** aceita arquivo de até 100 MB. O fluxo é: `upload_asset` com nome e tamanho exato → envio
  do arquivo por PUT na URL devolvida → usar o ID do asset no agendamento.
- Vídeo completo: versão 720p (até 100 MB). Vídeo de 1080p, de ~1,7 GB, não cabe no Buffer.
- Partes: arquivo vertical, uma por vez.

Limites: o plano atual aceita 10 posts agendados no Buffer ao mesmo tempo.

## Etapa 12: agendar

Canais no Buffer:
- YouTube: vídeo completo, `regularVideo`, categoria 27, privacidade conforme `publicacao.json`.
- TikTok: cada parte, no horário do calendário.
- Facebook: cada parte; `post` se passar de 90 s, `reel` se não passar.

Modo de agendamento: `customScheduled`, com data no formato ISO e fuso `-03:00`.
Exemplo: `2026-12-30T18:00:00-03:00`.

Ordem de agendamento: primeiro as partes que cabem no limite de posts; o resto fica para depois.

## Etapa 13: atualizar o calendário

Editar `docs/postagens_semana_AAAA-MM-DD.md` para refletir o que de fato foi agendado (data, horário,
canal, parte).

## Etapa 14: versionar

- Commitar só texto e arquivos pequenos (roteiros, JSON, miniaturas, cenas). **Nunca** vídeos (`.mp4`) ou
  pastas `partes/`: são grandes demais para o git.
- Trabalhar em branch de feature (ex.: `producao-epNN`). Não subir direto para a branch principal sem decisão.
- Mensagem de commit com o rodapé de atribuição definido pelo projeto.

---

## Pendências conhecidas (abril a dezembro de 2026)

1. Conflito de nome: existe um post agendado no YouTube (28/12, 18:00) com o título "Quatrocentos reais
   por um site inteiro", de outra linha de produção, também chamado EP06. Precisa de decisão antes de agendar.
2. Limite de 10 posts agendados no Buffer.
3. Regra de partes: o `qa_partes.py` ainda corta em 96 s; a regra combinada é 180 s.
4. `qa_video.py` precisa do `whisper-cli`, que não está instalado no ambiente atual.
5. Narração do EP06 com 1.220 palavras, abaixo do alvo de 1.700–1.800 do dono.

---

## O que uma IA de texto consegue fazer sozinha

| Etapa | Consegue sem computador? |
|---|---|
| 1. Tema e ficha | Sim |
| 2. Roteiro | Sim |
| 3. Validação do roteiro | Parcial (contagem manual) |
| 4. Narração (áudio) | Não sem o motor de voz |
| 5. Planos e cenas | Parcial (gerar a descrição; o render exige o motor) |
| 6. Render | Não |
| 7. Mixagem | Não |
| 8. Finalização | Não |
| 9. Cortes verticais | Não |
| 10. Título, descrição, tags | Sim |
| 11. Upload | Não sem acesso à rede e ao Buffer |
| 12. Agendamento | Sim, se houver acesso à API do Buffer |
| 13. Calendário | Sim |
| 14. Versionamento | Sim, se houver acesso ao repositório |

Conclusão: o roteiro e os textos podem ser feitos por um modelo de texto. Render, áudio, cortes e subida
de arquivo precisam de um computador com os programas listados e de conexão com Buffer e GitHub.
