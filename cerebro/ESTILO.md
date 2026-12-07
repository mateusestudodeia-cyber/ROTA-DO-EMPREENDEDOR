# Bíblia do estilo: Rota do Empreendedor

> **Veja antes de ler:** `cerebro/biblioteca_visual/*.jpg` mostra cada asset validado, renderizado pelo próprio motor. Para regenerar: `node cerebro/biblioteca_visual/gerar.js`.

Fonte: `biblioteca/referencias/dia1_30dias/` (análise quadro a quadro) e as curvas do editor do dono (05/12/2026).
Vale para **qualquer tema**, seja futebol, agricultura, finanças ou culinária. O tema muda os objetos. O estilo não muda.

## 1. Gramática de planos

| Tipo | O que é | Quando usar |
|---|---|---|
| `abertura` | Anel "DIA n" com o contador n/total | Sempre o 1º plano. É o gancho com número. |
| `personagem` | Carlos 2D dentro de um cenário 3D (quarto ou cozinha) | Emoção, situação, conselho em 1ª pessoa |
| `info` | Fundo azul-marinho com grade animada e um gráfico no centro | Dado, regra, missão, número, lista |

- **1 frase = 1 plano**, de no máximo 14 palavras. Cada plano dura em média ~2,1 s.
- Só **corte seco** entre planos. Não há transição.
- Não ponha mais de **3 planos do mesmo tipo seguidos**: alterne personagem e info. O compilador barra se isso acontecer.
- Estrutura do roteiro, conforme o agente roteirista do guia dos 11 agentes e a validação de `cerebro/roteirista.js`. São 12–16 planos:

| Bloco | Planos | No estilo |
|---|---|---|
| GANCHO (≤30 s) | 1–2 | Abertura "DIA n" ou o plano da fórmula escolhida (veja `FORMULAS` em roteirista.js), mais o erro comum |
| PROMESSA | 1 | O que a pessoa leva no fim, por exemplo "três ajustes" |
| BLOCO 1–5 (de 3 a 5) | 2–3 cada | Abre renovando a curiosidade ("O problema?", "Missão dois:", "Só que…"). Info com gráfico, depois o personagem vivendo a missão |
| CHAMADA | 1 | Personagem confiante: "Amanhã tem dia dois. Segue pra não perder." |
| FECHO | 1–2 | Checklist e calendário com "dia n concluído" |

## 2. Expressões → pose → trilha

| expr | pose | emoção da trilha |
|---|---|---|
| neutro | em_pe | curiosidade |
| preocupado / surpreso / desesperado | desespero | tensão |
| exausto / cansado / triste | triste | tensão / tristeza |
| dormindo | em_pe (com zzz) | calma |
| animado / rindo | comemorando | alegria |
| feliz | acenando | alegria |
| confiante / bravo | braços cruzados | vitória |
| determinado | apontando | superação |
| pensativo | pensando | curiosidade |

O personagem nunca fica parado: ele **respira** (ciclo de 3,4 s), **pisca** (a cada 2,8–4,6 s, com o olho fechado por 0,1 s) e muda de pose em 0,32 s com a curva `pico_suave`.

## 3. Cores semânticas, as únicas permitidas na legenda

| Cor | Hex | Significado |
|---|---|---|
| vermelho `verm` | #F84038 | erro, perigo, custo, "não" |
| amarelo `amar` | #F8D008 | número, destaque, título |
| verde `verd` | #30C850 | acerto, ganho, "sim" |
| azul `azul` | #40C0F8 | conceito, termo técnico, calma |

- Fundo info: azul-marinho #0B1C3C → #07254B, com uma grade de 72 px.
- Cartões: #0B3B6D com borda #7FD3F7.
- Na fala, colora **no máximo 2 palavras** com `"cores":{"palavra":"verm"}`.

## 4. Legenda

- Fonte Anton 82 px, branca, com contorno preto de 13 px e sombra. Fica centralizada embaixo.
- Mostra a **frase inteira**, em até 2 linhas equilibradas. Acima de 26 caracteres, quebra.
- Cada trecho novo entra com um pop de 40% → 100% em 4 quadros (curva `estalo`).

## 5. Curvas de movimento (`biblioteca/movimento.js`)

| Preset | Bézier | Uso |
|---|---|---|
| pico | .825,0,.15,1 | entradas grandes, câmera |
| pico_suave | .695,0,.29,1 | deslize de objeto, câmera 3D, troca de pose |
| freio | .35,0,0,1 | texto e ícone chegando, barras crescendo, contadores |
| arranque | 1,0,.75,1 | saídas, quedas |
| geo | .37,0,.33,.98 | movimento contínuo (órbita, deriva) |
| estalo | .16,1,.3,1 | pop de legenda, jump-zoom |
| passa | .34,1.56,.64,1 | pop de ícone, selo, etiqueta (ultrapassa e volta) |

Regras:
- Nunca use `linear` em nada que o olho acompanha.
- Ícones entram com `passa` em 0,22–0,24 s.
- Listas entram um item a cada 0,5 s.

## 6. Câmera e cenário 3D

- Cenários: `quarto` e `cozinha`, com texturas procedurais (reboco, tábuas, tecido, granito, cerâmica). A luz pode ser `dia` ou `noite`.
- Movimentos: `dolly`, `pan`, `sobe` e `orbita`. A força padrão é 0,35, sutil como na referência. O compilador alterna os movimentos sozinho.
- O personagem fica **ancorado ao chão** (raycast). Ele acompanha o dolly e não desliza.
- Acabamento final: granulação de filme a 10% e vinheta radial. Para desligar, use `TEXTURA=0`.

## 7. Gráficos disponíveis (`grafico.tipo`)

| tipo | campos |
|---|---|
| `anel` | texto, sub, icone, cor, prog |
| `contador` | de, ate, pre, suf, dec, icone, cor, dur |
| `relogio` | de [h,m], ate [h,m] |
| `comparacao` | a, b (emoji), rotA, rotB |
| `barras` | valores, rotulos, titulo, cor |
| `calendario` | dia, marcados, titulo |
| `checklist` | itens (3–4 itens curtos), titulo, passo |
| `etiqueta` | texto (riscado) |
| `proibido` | icone |
| `icone` | icone, tam |
| `bolhas` | cor |
| `nivel` | de, ate, suf, cor, cheio |
| `diario` | titulo, linhas, riscar (índices). No roteiro: `CADERNO: título \| linha / linha / ~linha riscada` |
| `escolha` | a, b (`\|` quebra linha), pergunta. No roteiro: `ESCOLHA: opção A / opção B`. Só no fim do episódio |

Ícones são emoji (Noto Color Emoji). Por isso qualquer tema tem objeto: 🌱🚜🐄 para agricultura, ⚽🥅 para futebol, 💰📈 para finanças.

## 8. Como traduzir qualquer ideia

1. Escolha **3 ganchos** de `canal/ganchos.md` (as 21 fórmulas) e marque um. O padrão da referência é a 12, "O número".
2. Ache o **número da promessa**, por exemplo "30 dias" ou "3 erros". Ele vai para a abertura e é falado nos primeiros 30 s.
2. Liste **o erro comum** (personagem preocupado) e **a verdade** (info com `proibido` ou `comparacao`).
3. Transforme o conteúdo em **missões concretas e mensuráveis**. Cada uma vira um plano info com gráfico.
4. Intercale com o personagem **vivendo** a missão, mudando a expressão conforme o sentimento.
5. Feche com checklist, calendário e a chamada para o próximo episódio.
6. **Não invente fatos.** Número técnico só se for verificável; se não for, deixe vago ou fictício e declarado.

## 9. Série com jornada (referência `biblioteca/referencias/bunker_temporada`)
Esses elementos ficam por cima do plano e vêm do cabeçalho do roteiro (veja `serie_jornada.jpg`):
- **`DIA N`** no canto superior direito. Cabeçalho: `**Dia por cena:** 1=12, 9=13`. Conte desde o envelope da dívida (EP03 = dia 1).
- **Cronômetro regressivo** abaixo do DIA. Cabeçalho: `**Prazo por cena:** 6=480` (segundos a partir do início da cena). Use só quando a fala marca um prazo real ("o banco fecha em 8 minutos"). Fica vermelho no último minuto.
- **Caderno do Carlos** (`CADERNO:`): inventário e contas com letra de mão azul (Patrick Hand, OFL). A linha riscada em vermelho marca o que mudou.
- **Cartão de escolha** (`ESCOLHA:`): última cena antes da chamada, com a pergunta "E VOCÊ?".

Ritmo: a explicação continua com planos de ~2,2 s. Nas cenas de **ação ou tensão**, segure de 4 a 6 s (escreva a ação como uma fala só, mais longa; o decupador ainda não tem um campo de duração) e deixe a ação acontecer dentro do plano.
