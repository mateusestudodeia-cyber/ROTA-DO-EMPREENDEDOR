---
name: estilo-rota
description: Transforma qualquer ideia (futebol, agricultura, finanças, qualquer tema) em vídeo no estilo validado do canal Rota do Empreendedor — stick figure 2D em cenário 3D, infográficos na grade azul, legenda Anton colorida, curvas bézier da casa, corte seco ~2,1 s. Use sempre que o dono mandar uma ideia de vídeo, pedir "no mesmo estilo", ou mandar um novo vídeo de inspiração para estudar.
---

# Estilo Rota: ideia → vídeo fiel à referência

O estilo já foi validado. **Não invente estilo novo**: confira a biblioteca e siga-a. A inspiração manda; na dúvida, faça igual à referência.

## 0. Antes de tudo, olhe a biblioteca (obrigatório)
Leia estas imagens com Read (são leves, ~200 KB cada). São os assets aprovados, renderizados pelo próprio motor:

| Folha | Mostra |
|---|---|
| `cerebro/biblioteca_visual/movimento_e_cores.jpg` | as 8 curvas bézier e o uso de cada uma, a paleta semântica e as regras de ritmo |
| `cerebro/biblioteca_visual/expressoes.jpg` | as 16 expressões do Carlos |
| `cerebro/biblioteca_visual/poses.jpg` | as 12 poses |
| `cerebro/biblioteca_visual/personagens.jpg` | os 8 personagens fixos |
| `cerebro/biblioteca_visual/graficos.jpg` | a abertura e os 12 gráficos info |
| `cerebro/biblioteca_visual/cenarios_3d.jpg` | quarto e cozinha, de dia e de noite |
| `cerebro/biblioteca_visual/estilos_guia.jpg` | inserts do guia do documentário: quadro de investigação, jornal, linha de dinheiro, mapa de rotas e tiras de papel |
| `cerebro/biblioteca_visual/serie_jornada.jpg` | DIA N, cronômetro de prazo, caderno do Carlos e cartão de escolha do fim |
| `cerebro/biblioteca_visual/elementos.jpg` | etiqueta, ícone, selo, zzz, título e cores na legenda |

O plano exato que gerou cada quadro está em `cerebro/biblioteca_visual/indice.json`. Para usar um asset, copie esse trecho.

Depois leia:
- `cerebro/ESTILO.md`, a bíblia (gramática de planos, cores, curvas, câmera e campos de cada gráfico).
- `biblioteca/referencias/dia1_30dias/README.md`, a análise quadro a quadro do vídeo de inspiração (timeline de 30 planos, ritmo e paleta).
- `biblioteca/referencias/bunker_temporada/README.md`, as técnicas de série que prendem por horas (dia, ritual, inventário, regras, plantar e pagar, escolha no fim).

## 1. Ideia → plano (fórmulas de roteiro)
As fórmulas vêm do guia "Os 11 agentes do Claude" (PDF e página): o agente roteirista e as 21 fórmulas de gancho.
1. Leia `canal/ganchos.md` (as 21 fórmulas adaptadas) e `canal/perfil-do-canal.md`. A tradução de cada fórmula para planos está em `FORMULAS` de `cerebro/roteirista.js`.
2. Escreva **3 ganchos**, cada um com o número da fórmula, e marque o escolhido:
   - não use as fórmulas 3 e 18;
   - as 19 e 20 só entram com `fonte`;
   - não repita a fórmula do vídeo anterior.
3. Monte os blocos nesta ordem, com o campo `bloco` em cada plano:
   - **GANCHO** (≤30 s, com o número do título falado);
   - **PROMESSA** (o que a pessoa leva);
   - **3 a 5 BLOCOS**, cada um abrindo com uma frase que renova a curiosidade;
   - **CHAMADA**;
   - **FECHO**.
4. Regras do roteirista:
   - frases faladas, sem travessão;
   - o gancho promete só o que o vídeo entrega;
   - fato com número leva `fonte` ou `ficcao:true` (senão fica marcado [CONFERIR]);
   - nada de promessa de ganho.
5. Estilo:
   - 12–16 planos de até 14 palavras, com no máximo 2 palavras coloridas;
   - o tema só troca os **emoji e as palavras**.
6. Escreva `cerebro/ideias/<slug>.json`. O exemplo completo está em `cerebro/ideias/futebol_chute.json`.
7. Rascunhos e variações vão para o Ollama local (regra do CLAUDE.md). O Claude faz só a versão final.

## 2. Compilar e produzir
```bash
node cerebro/compilar.js cerebro/ideias/<slug>.json
```
Se o compilador reprovar, corrija o plano. Não contorne as regras.

```bash
bash cerebro/produzir.sh <slug>
```
Leva cerca de 1,5 min para 30 s de vídeo e entrega `episodios/<slug>/<slug>.mp4`.

## 3. Conferir contra a biblioteca (obrigatório antes de entregar)
```bash
bash cerebro/conferir.sh <slug>
```
Leia `episodios/<slug>/build/folha.jpg`, com 1 quadro por plano. Nunca abra o vídeo inteiro.

Compare a folha com as folhas da biblioteca e responda sim ou não a cada item:
- [ ] Legenda com a frase inteira, em até 2 linhas, Anton branca com contorno, sem corte no meio.
- [ ] Cores da legenda só nos significados certos: vermelho = erro, amarelo = número, verde = acerto, azul = conceito.
- [ ] Personagem e cenário 3D alternam com info na grade azul, sem mais de 3 planos iguais seguidos.
- [ ] Gráficos grandes e centrados como em `graficos.jpg`, sem encostar na legenda.
- [ ] A expressão combina com a fala.
- [ ] Planos de ~2,1 s, só corte seco.

Se algum item falhar, corrija com Edit (no plano ou no componente), produza de novo e confira de novo.

## 4. Quando o dono mandar um NOVO vídeo de inspiração
1. Extraia uma folha de 8–12 quadros (`ffmpeg ... tile=4x2`, 640x360) e anote:
   - personagens, expressões e ambientes;
   - objetos, legendas, ritmo (duração dos planos) e paleta.
2. Crie a análise em `biblioteca/referencias/<nome>/README.md` e `elementos.json`, no mesmo formato de `dia1_30dias`. Não suba os quadros do vídeo de terceiros ao git.
3. Implemente o que faltar no motor:
   - `biblioteca/personagens.js` para expressões e poses;
   - `biblioteca/serie.js` e `cerebro/estilo.js` (G) para gráficos;
   - `biblioteca/cenario3d.js` para cenários;
   - `biblioteca/movimento.js` para curvas.
4. Acrescente o novo asset em `cerebro/biblioteca_visual/gerar.js` e rode `node cerebro/biblioteca_visual/gerar.js`.
5. Atualize o ESTILO.md. A biblioteca visual tem que mostrar tudo o que o estilo permite.

## 5. Episódio da série (~10 min, 2 por semana): o formato principal do canal
**Regra de ouro:** não é documentário nem fato histórico. É a história do **Carlos vivendo o empreendedorismo para ganhar mais dinheiro e construir riqueza**. Em cada episódio ele tenta uma forma de ganhar dinheiro, passa por um desafio, supera e aprende. Tudo deste guia (pesquisa, blocos, vozes, inserts) serve essa história. Veja a regra completa no topo de `OPERACAO.md` 4F.

Os episódios `epNN` seguem o `OPERACAO.md` (seções 4.2 e 4.3), com o mesmo estilo e as mesmas fórmulas:
1. Escreva o roteiro longo (1.700–1.800 palavras), em etapas, conforme `canal/metodo_roteiro.md`: premissa, Story Circle, personagens, falas para o ouvido, storyboard e revisão de retenção. O "Texto na tela" de cada cena lista os números e as frases que vão virar gráfico, separados por " · ".
   Use pelo menos 4 técnicas de série da seção G2 do método. Cabeçalhos opcionais: `**Dia por cena:**` e `**Prazo por cena:**`. Inserts: `CADERNO:` e `ESCOLHA:` (no fim).
   No cabeçalho, ponha `**Caixa por cena:**` e `**Patrimônio por cena:**` (formato e regra em `canal/placar.json`, `_caixa_patrimonio`). O placar mostra os dois do EP04 em diante.
2. Rode `python3 motor/nota_roteiro.py episodios/epNN/roteiro.md` (85+/100, sem falha grave: gancho com nota, 7 batidas, rearmes e anti-IA). Depois rode `python3 motor/qa_roteiro.py` e depois `python motor/narrar_ep.py epNN`.
3. Rode `node cerebro/longo.js epNN`. Ele decupa cada fala em planos de ~2,2 s no estilo da biblioteca e acrescenta o placar, a abertura e a chamada.
   O diretor aplica o enquadramento GERAL, MÉDIO e CLOSE (abre a cena no geral e faz o pico de emoção em close). Para forçar um enquadramento: `direcao.json` com `{"id":{"enq":"close"}}`.
4. Confira 16 quadros com `node motor/render.js epNN --quadros …` e compare com a biblioteca. Ajuste em `direcao.json`.
5. Produza com `bash motor/produzir.sh epNN` e confira com `bash cerebro/conferir.sh epNN`.
6. Do guia do documentário animado (`OPERACAO.md` 4F):
   - antes do roteiro, `pesquisa.md` com fonte para os conceitos reais;
   - `[VOZ: nome]` em cada fala de personagem (mapa em `canal/vozes.json`);
   - inserts por prefixo no Texto na tela: `QUADRO:`, `MANCHETE:`, `LINHA:`, `ROTA:` e `TIRAS:` (veja `estilos_guia.jpg`);
   - antes de publicar, rode `bash cerebro/revisao.sh epNN` e `node cerebro/pacote.js epNN`.

## Regras fixas
- Use só ferramentas livres (MIT, Apache, BSD ou OFL) e só CPU.
- Não copie personagens nem textos de outros criadores. Copie a gramática visual, não o conteúdo.
- Episódios oficiais (`epNN`) seguem o `OPERACAO.md`. O 3D foi aprovado pelo dono em 05/12/2026.
- Na conversa vai só um resumo curto. Os detalhes vão para arquivo.
