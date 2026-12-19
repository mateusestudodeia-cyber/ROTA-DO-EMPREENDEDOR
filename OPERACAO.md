# OPERAÇÃO DO CANAL "ROTA DO EMPREENDEDOR" — arquivo único

> Para quem executa (sessão nova, sem histórico): **leia só este arquivo e siga-o.** Não é preciso ler conversas antigas.
> Tudo o que você precisa está aqui e neste repositório (`mateusestudodeia-cyber/rota-do-empreendedor`).
> Economize tokens: leia arquivos grandes por partes, use `rtk`/`tl-symbols` (ver `CLAUDE.md`) e responda com relatório curto.

## 0. O que fazer HOJE (decida pela data, fuso America/Sao_Paulo)
0. **Primeiro comando de TODA execução (economia de tokens):** `bash motor/instalar_rtk.sh; export PATH=$HOME/.local/bin:$PATH`
   (instala o RTK, repo `rtk-ai/rtk`, se faltar; nunca falha a rotina). Depois, **todo comando de shell que gera saída passa pelo RTK**:
   `rtk git pull`, `rtk git status`, `rtk git log`, `rtk grep`, `rtk ls`, `rtk json arquivo --keys-only`, `rtk err <comando>` (só erros) e `rtk log <arquivo>`.
   **Regra de ouro:** todo comando do projeto roda por `motor/r.sh <comando>` (= `rtk err`, só mostra erros e o resultado final, mantém o código de saída) — render, narração, mixagem, cortes, thumbs, capítulos, preparar ambiente.
   Exceções (preciso da saída inteira, ela é curta): `python3 motor/agenda_hoje.py`, `python3 motor/titulos.py …` e `python motor/cortes.py …`.
   Para ler arquivos use `rtk read arquivo` (ou `rtk json --keys-only`), nunca `cat`.
   Se o RTK não instalar, siga sem ele. Não instale ganchos (bloqueados); chame sempre o `rtk` diretamente.
1. **Todo dia:** execute a **Seção 3 — Postagem do dia**.
2. **Se hoje for domingo — ou segunda-feira e a semana seguinte ainda não estiver completa na agenda (retomada):** depois da postagem, execute a **Seção 4C** (números) e a **Seção 4 — Produção da semana seguinte**, aplicando a **Seção 4B** (retenção) e a **Seção 4D** (fala) em tudo.
3. Termine com o **relatório curto** (Seção 6).

## 1. O canal (contexto mínimo)
- Canal de empreendedorismo contado em histórias. Protagonista fixo: **Carlos Reis**, bonequinho de palito (topete de 3 fios,
  cachecol azul-petróleo). Elenco, arco e episódios já feitos: `canal/personagem.json`.
- Tudo gratuito e com licença comercial. Narração: **Piper `cadu` (pt_BR-cadu-medium, CC0)** — decisão do usuário em 09/12/2026 (padrão do canal a partir do EP04 refeito). A Kokoro `pm_alex` continua disponível com `VOZ=kokoro`.
- Episódios ficam em `episodios/epNN/` (roteiro.md, cenas.js, epNN.mp4, thumb.png, publicacao.json, partes/).

## 2. Cronograma fixo de postagem (DONO, 18/12/2026: YouTube segunda, quarta e sexta; partes no TikTok e Facebook nos dias seguintes)
Cada episódio é postado inteiro no YouTube e, nos dias indicados, suas PARTES vão ao TikTok e ao Facebook (mesmo vídeo vertical, textos diferentes):
| Dia | YouTube (vídeo completo, **18:00**) | TikTok + Facebook (partes) |
|---|---|---|
| Segunda | 1º episódio da semana | partes do 1º ep (dia 1 de 2) |
| Terça | — | partes do 1º ep (dia 2 de 2) |
| Quarta | 2º episódio da semana | partes do 2º ep (dia 1 de 2) |
| Quinta | — | partes do 2º ep (dia 2 de 2) |
| Sexta | 3º episódio da semana | partes do 3º ep (dia 1 de 3) |
| Sábado | — | partes do 3º ep (dia 2 de 3) |
| Domingo | — | partes do 3º ep (dia 3 de 3) e produção da semana (Seção 4) |

- **Quantas partes (DONO, 18/12/2026):** só 2 horários por dia, **12:00 e 18:00**, nas duas redes. Então 1º e 2º episódios = **4 partes** (2 dias × 2); 3º episódio = **6 partes** (3 dias × 2). Cada parte = duração do episódio ÷ N, cortada numa pausa (em um episódio de 8 a 10 min, as partes ficam com cerca de 1:20 a 2:30). Ordem crescente (Parte 1, 2, 3…): a primeira do dia às 12:00 e a segunda às 18:00.
- **Os curtos diários da Seção 3B continuam DESLIGADOS** (sem `canal/curtos/ATIVO`).
- Horários sempre com fuso `-03:00`. Tudo o que será postado está em `agenda.json` (cada item tem `quando`, `rede`, `video`, `titulo`, `texto`).
- **Semana 1 (já pronta na agenda):** EP01 (ter 01/12 a sex 04/12) e EP02 (YouTube qui 03/12; partes sáb 05/12 a seg 07/12).
- **A partir da semana de segunda 21/12:** todo domingo produz os **3 episódios** da semana seguinte (EP05, EP06 e EP07 → YouTube 21, 23 e 25/12; partes 21–22, 23–24 e 25–27/12, e assim por diante). O que já está na agenda (até 14/12) não muda.

## 3. Postagem do dia (Buffer)
Agende no Buffer **somente** os posts de HOJE. Nunca agende dias futuros (o plano gratuito permite só 10 agendados).
0. **Checagem de erros (antes de agendar):** `list_posts` dos últimos 3 dias, todos os canais. Para cada post com status `error`: reenvie UMA vez, nunca fora de ordem de parte (se a parte seguinte já saiu, reenvie mesmo assim e conte no relatório). Use `edit_post` com `mode: shareNow`. Confirme depois com `get_post` (status `sent`). Se falhar de novo, não insista: registre post, canal e a mensagem de erro no relatório. Posts `sent` ou `scheduled` não se tocam. Também confira se as partes de ontem de cada rede saíram nos 2 horários (12h e 18h) e conte as que faltaram.
1. `get_account` → `currentTime` = data de hoje. Organização e canais estão em `agenda.json` (`organizacao`, `canais`).
2. **Não leia `agenda.json` inteiro.** Rode `python3 motor/agenda_hoje.py` (mostra só os posts de hoje, com organização
   e canais) e use os itens cujo `quando` ainda está no futuro.
   Se não houver nenhum, registre "nada para hoje".
3. Evite duplicidade: `list_posts` da organização; pule itens que já tenham post no mesmo canal e no mesmo horário.
4. Para cada item, `create_post` com `mode: customScheduled`, `dueAt: quando`, `schedulingType: automatic`,
   `channelId: canais[rede]`, `assets: [{video:{url: video}}]`, `text: texto` e:
   - youtube: `metadata.youtube = {type:'regularVideo', title: titulo, categoryId:'27', privacy:'public', madeForKids:false}`
   - facebook: `metadata.facebook = {type: facebook_tipo}` ('reel' até 90 s; 'post' acima disso)
   - tiktok: `metadata.tiktok = {title: titulo, isAiGenerated: true}` (o usuário pediu a marcação de IA)
5. Não edite nem apague posts existentes. Não poste nada fora da agenda. (Thumbnail do YouTube: ver regra abaixo, é colocada via Composio.)
6. **Thumbnail do YouTube — REGRA DO DONO (10/12/2026): a thumb é colocada NA MESMA HORA em que o vídeo vai ao ar.** Assim que o vídeo do episódio for publicado no YouTube (ou ao agendar o upload), aplique a thumb `thumb.png` (da `main`) no mesmo passo, com `YOUTUBE_UPDATE_THUMBNAIL`, antes de dar o passo seguinte. Não deixe a thumb para depois. A tarefa agendada abaixo fica só como rede de segurança, para o caso de a thumb não ter sido aplicada no momento da publicação:** (tarefa agendada separada, segunda, quarta e sexta às 18:40, depois do vídeo ir ao ar; a rotina diária das 07:41 NÃO tem o conector Composio e não faz esta etapa): Para cada item `*-youtube` da `agenda.json` com `quando` já passado e o episódio ausente de `canal/thumbs_aplicadas.json`: `COMPOSIO_SEARCH_TOOLS` (youtube) → `YOUTUBE_LIST_CHANNEL_VIDEOS` (`mine:true`, conta `youtube_chora-topped`) → ache o `videoId` pelo título exato (se o vídeo ainda não aparece, termine e a próxima execução tenta de novo) → `YOUTUBE_UPDATE_THUMBNAIL` com `thumbnailUrl` = `https://raw.githubusercontent.com/mateusestudodeia-cyber/rota-do-empreendedor/main/episodios/epNN/thumb.png` (1280x720, <2 MB, na main). Sucesso: registre `{"epNN": {"videoId", "aplicada_em"}}` em `canal/thumbs_aplicadas.json` e faça commit/push. Falhou: conte no relatório, sem loop.

## 3B. Vídeos curtos diários para TikTok e Facebook (DONO, 17/12/2026) — substitui as "partes" dos episódios longos

> **Modelo aprovado pelo dono (18/12/2026): `curto_20261218_c`** (História+Ensina: Carlos vive a situação, compara dois caminhos em número, 3 passos, placar final e pergunta; 42 planos, corte a cada ~2,4 s). Siga o `cerebro/ideias/curto_20261218_c.json` como molde. **Padrão anterior (17/12):** vídeo-modelo `curto_20261218_a` (92 s, 40 planos, placar NO BOLSO, zoom contínuo em todo plano, soco de zoom nas palavras-chave, clarão e tremida nas revelações, pop a cada corte). Todo curto diário segue esse padrão: mínimo 90 s, nada parado.
> **Dissecação dos curtos:** antes de produzir, ler `docs/dissecao_curtos.md` (mudança visual a cada ~2 s, Carlos reage, final com recompensa).
**Regra do dono:** TikTok e Facebook NÃO recebem mais partes cortadas dos episódios longos. Recebem **vídeos curtos feitos só para o formato curto**, com roteiro, gancho e edição próprios: **2 por dia, um às 12:00 e outro às 18:00, cada um postado no TikTok e no Facebook (Reels)**, todos os dias, gerados e postados na rotina das 07:41. O YouTube continua só com os episódios longos (segunda, quarta e sexta).
**Interruptor de segurança:** esta seção só roda se existir o arquivo `canal/curtos/ATIVO` (criado pelo dono ao aprovar os testes). Sem ele, registre "curtos desligados" no relatório e siga o resto.
**Passo a passo (cada dia, antes da postagem da Seção 3):**
1. Escolha 2 temas **da FILA VIRAL** de `canal/curtos/banco_temas.md` (nota de viralidade 6 ou mais de 8; registre a nota em `historico.json`) e só use o banco geral quando a fila acabar; repita o que o Buffer mostrar que performou que não estejam em `canal/curtos/historico.json`, com fórmulas de gancho diferentes entre si e diferentes do último vídeo (`formula_anterior`).
1A. **Série "O CARLOS TENTA" (dono, 17/12/2026):** o Carlos tenta uma forma de ganhar dinheiro (temas 31 a 42 do banco), mostra quanto rendeu no dia e faz a conta "se eu fizesse isso todo dia…". Regras completas em `canal/curtos/banco_temas.md`: personagem fictício, plano com número leva `ficcao:true`, conta que bate, resultado modesto e plausível, custo e tempo à vista, sem as palavras de promessa barradas pelo validador. **Não há aviso fixo na tela** (decisão do dono). **Mix diário:** o vídeo das 12:00 é da série "O Carlos tenta" (temas 31 a 42, "O Carlos tenta") e o das 18:00 alterna entre EXPLICA e MOTIVA (temas 51 a 64: conceito de dinheiro/negócio ou atitude com UM passo para fazer hoje); o banco geral (1 a 30) entra quando faltar tema. Motivar é dar o primeiro passo concreto, nunca prometer ganho.
1B. **Retenção (pesquisa de 17/12/2026, `docs/guia_curtos_retencao.md`, obrigatória):** 1º plano com até 6 palavras e número/perigo/pergunta; planos de até 10 palavras e nenhum acima de 3,5 s; 2 a 3 laços abertos (promete no gancho, entrega no último terço); duração mínima 90 s (máx. ~110 s): como é longo para curto, o ritmo manda: RODADAS de ~25 s, cada uma com mini-recompensa (número que sobe, placar `hud`), gancho de reengajamento no fim de cada rodada ("o terceiro me surpreendeu") e uma virada ("mas e se…") no meio; último plano retoma o assunto do 1º e traz o cartão "E VOCÊ?".
2. Escreva `cerebro/ideias/curto_AAAAMMDD_a.json` (12h) e `_b.json` (18h), seguindo a skill `estilo-rota` e o molde de `curto_20261217_a.json`: 10 a 14 planos, cada fala com até 14 palavras; **o 1º plano é o gancho e fala o número ou a promessa em 2 s**; uma ideia só por vídeo; conta simples com números pequenos marcados `"ficcao":true`; sem promessa de ganho; **último plano = `escolha` com "E VOCÊ?"**; duração total de **no mínimo 1:30 (90 s)** e no máximo ~110 s (decisão do dono, 17/12/2026); Carlos fala em 1ª pessoa quando conta algo dele.
3. `node cerebro/compilar.js cerebro/ideias/<slug>.json` (se reprovar, corrija o plano, não contorne as regras).
4. Produza: `SEM_LEGENDA=1 NARRADOR=carlos RITMO=acelerado VEL=1.15 bash cerebro/produzir.sh <slug>` (voz cadu, mais rápida, trilha por emoção, boca do Carlos só na voz e parada nas pausas; ~3 min por vídeo) e depois `/home/user/estudio/.venv/bin/python motor/curto.py <slug>` (vertical 1080x1920, legenda UMA palavra por vez, barra de progresso). Se faltar ferramenta no ambiente, rode `bash motor/preparar_ambiente.sh` primeiro.
5. QA obrigatório antes de postar: `ffprobe` (1080x1920, 90–115 s, com áudio, nenhum plano acima de 3,5 s), 4 quadros conferidos (texto cortado nas laterais, legenda legível, painel sem sobreposição) e `rtk err` no log. Reprovou: refaça o vídeo; nunca poste um curto reprovado.
6. Copie `episodios/<slug>/<slug>_vertical.mp4` para `canal/curtos/videos/<slug>.mp4`, crie `canal/curtos/<slug>.json` (`titulo` ≤ 70 caracteres com emoji, `texto_tiktok` com 3 a 4 hashtags, `texto_facebook`), acrescente a linha em `canal/curtos/historico.json`, commit e push na `main` (o Buffer lê o vídeo pelo link `https://raw.githubusercontent.com/mateusestudodeia-cyber/ROTA-DO-EMPREENDEDOR/main/canal/curtos/videos/<slug>.mp4`).
7. Agende no Buffer (regras da Seção 3, item 4): 4 posts, `customScheduled`, hoje às 12:00 e 18:00 (-03:00): tiktok (`isAiGenerated:true`, `title`) e facebook (`type:'reel'`; como o curto passa de 90 s, se o Buffer recusar o reel, reenvie UMA vez como `type:'post'` e registre) para o vídeo `_a` às 12:00 e para o `_b` às 18:00. Se o horário já passou, pule o post e registre.
8. Relatório curto: temas, fórmulas, durações, QA e os 4 posts agendados.
Padrão de edição dos curtos (`motor/curto.py`): vídeo no meio sobre ele mesmo desfocado, legenda grande de uma palavra (já no 1º quadro), soco de zoom nas palavras-chave, cor na palavra-chave, barra de progresso, final com a pergunta "E você?" para gerar comentário.

### Música de fundo (DONO, 19/12/2026): usar só a que combina com a emoção
- Biblioteca extra CC0: `alvana-audio` (mapa em `musica/alvana_mapa.json`; baixar com `/home/user/estudio/.venv/bin/python motor/musicas_alvana.py`, os .wav ficam em `musica/alvana/`, fora do git; nunca usar a pasta `corporate`, que é CC BY).
- A partir do EP05 o `audio_auto.py` usa o padrão `TRILHAS=alvana`: cada cena com emoção reconhecida (suspense, urgência, virada, triunfo, dinheiro, intimidade, melancolia, esperança, mistério, humor) recebe uma faixa dessa emoção; cena sem emoção reconhecida mantém a trilha original (sem música é melhor que música errada). Máximo de 4 faixas diferentes por vídeo, sem repetir a mesma faixa em emoções diferentes. EP01–04 e os curtos não mudam.
- Conferência do relatório de domingo: para cada episódio novo, listar cena → emoção → faixa e dizer se a faixa serve ao que o espectador deve sentir; trocar no `alvana_mapa.json` o que não servir.

## 4. Produção da semana seguinte (somente aos domingos)
> **DONO, 18/12/2026: as partes dos longos voltam ao TikTok e ao Facebook no calendário da Seção 2 (1º ep: seg e ter; 2º ep: qua e qui; 3º ep: sex, sáb e dom). Os curtos diários da Seção 3B estão DESLIGADOS.**
> **Regra de viralização (vale a partir dos episódios gerados no domingo 13/12/2026):** antes de escrever o roteiro, aplique a Seção 4B (retenção) e a Seção 4E (guia de viralização) para título, miniatura, primeiros 30 s, edição, final, descrição e tags. No relatório de domingo, diga quais regras da 4E foram aplicadas em cada episódio novo.
### 4.0 Precisa produzir?
Próxima segunda = T. Se `agenda.json` já tem itens com data ≥ T, registre "semana de T já produzida" e pule a Seção 4.

### 4.0b Produção retomável (proteção contra limite de uso)
- Antes de cada etapa, veja o que já existe e **pule o que já está pronto**: `roteiro.md` → `build/timeline.json` →
  `cenas.js` → `epNN.mp4` → `thumb.png` → `publicacao.json` → `partes/` → itens na agenda.
- **Ao terminar cada etapa, faça commit e push imediatamente** ("epNN: roteiro pronto", "epNN: vídeo pronto"…).
  Assim, se a sessão parar por limite de uso, nada se perde e a próxima execução (segunda) continua de onde parou.
- Só acrescente os itens em `agenda.json` quando os 3 episódios (vídeo, thumb e publicacao.json) estiverem prontos (agenda nunca
  aponta para vídeo inexistente).
- Economia: leia só o necessário, não repita renders já feitos, use as contact sheets em vez de olhar vídeos.

### 4.1 Ambiente
`rtk git pull` e `motor/r.sh ./motor/preparar_ambiente.sh` (cria o link `/home/user/estudio` → repositório, o `.venv`, baixa o Kokoro do GitHub).
Trabalhe sempre em `/home/user/estudio`. Playwright e FFmpeg já vêm instalados.

### 4.2 Roteiros (EP n e EP n+1; n = maior NN entre as pastas `episodios/epNN` com nome exato `ep` + dígitos, ignorando `ep01_final`, `ep01_teste*` e outras de teste, + 1)

**NOTA DO ROTEIRO (obrigatória antes de narrar):** `python3 motor/nota_roteiro.py episodios/epNN/roteiro.md` precisa dar 85+/100 sem falha GRAVE. Inclui os 3 ganchos com nota, o arco de 7 batidas (Opositor, Fundo do poço, Virada e Callback no cabeçalho), os rearmes a cada ≤90 s e a passada anti-IA. Detalhes em `canal/metodo_roteiro.md`, parte "Camada viral".
**COMPLEMENTO (05/12/2026):** some ao método abaixo o `canal/metodo_roteiro.md` (do script-weaver, MIT): premissa em 4 linhas (quer, impede, perde, precisa); Story Circle de 8 passos dentro dos 6 blocos, com o passo 5 como sucesso enganoso; linha **Visual:** que acrescenta e não repete a fala; e a revisão de retenção como espectador.
**MÉTODO DE ROTEIRO (obrigatório a partir do EP03):** siga `canal/roteiro_craft.md` (premissa e ideia de controle, motor da série, atos com act-outs, cena como virada de valor, diálogo como ação, cliffhanger que nasce do personagem).
**Antes de escrever:** leia `canal/perfil-do-canal.md` (público, tom, 5 regras, risco de conteúdo inautêntico) e `canal/ganchos.md`. Teaser: escreva 3 opções, cada uma com o nome da fórmula de `ganchos.md`, e registre a escolhida no cabeçalho (`- **Gancho (fórmula):** 15. Quanto custa — "…"`). O número que vai no título tem de ser falado nos primeiros ~30 s (≈80 palavras de narração).
Etapas, salvando cada uma: 1) premissa, ideia de controle e pergunta do episódio (5 linhas); 2) estrutura em teaser + 3 a 4 atos com os act-outs; 3) cena a cena com "Quer/se opõe" e "Valor: abertura → fechamento"; 4) narração no formato do EP03; 5) `python3 motor/qa_roteiro.py episodios/epNN/roteiro.md` (deve APROVAR); 6) diagnóstico escrito das 12 perguntas (Seção 9 do guia) em `episodios/epNN/diagnostico.md`, listando os pontos fracos; 7) corrigir e só então narrar.
**Roteiros já prontos:** se existir `canal/roteiros_prontos/epNN.md`, use-o como base (copie para `episodios/epNN/roteiro.md`); se for `epNN_esboco.md`, escreva a narração completa a partir do esboço, no formato de `canal/roteiros_prontos/ep03.md`, e rode o QA. Não reescreva o que já está aprovado.
Aprofundamento (só por seção, quando precisar): `biblioteca/roteiro_skills/` (MIT) e a pesquisa em `canal/pesquisa_roteiro.md`.
Modelo vivo do estilo v2 (cartão, missão, selo, relógio, checklist): `canal/exemplos/estilo_v2/` (roteiro, cenas e vídeo demo de 27 s). Copie a estrutura, não o conteúdo.
- Leia `canal/arco.md` inteiro na 1ª vez; depois só a seção da temporada/arco atual + "O passado da escola". Meta do dono: o MELHOR canal de empreendedorismo em histórias — Carlos constrói um império, narrativa emocional (escola, rejeição, quem o humilhou e depois pede emprego, resolvido com caráter, não vingança).
- Leia `canal/arco.md` (direção do dono: Carlos empreendedor em série, Claude Code, livros reais, mentores FICTÍCIOS, evolução). Nunca pessoas reais como personagens com falas inventadas.
- Leia `canal/personagem.json` e só o **final** do último `roteiro.md` (o gancho de continuação).
- Pense em 10 ideias rápidas (cenários/conflitos novos) e escolha 2 que continuem o gancho e o arco do Carlos.
- Escreva `episodios/epNN/roteiro.md` no **mesmo formato** de `episodios/ep02/roteiro.md` (cenas com Visual, Texto na tela,
  Emoção/Transição/Edição e o bloco **Narração** com [PAUSA CURTA]/[PAUSA LONGA]/[PAUSA DRAMÁTICA]/[ÊNFASE]/[TONALIDADE: …]/[RITMO: ACELERADO|NORMAL|LENTO]), seguindo a Seção 4D.
- Estrutura obrigatória (14 etapas): gancho, situação inicial, problema, primeira tentativa, obstáculo, erro, consequência,
  descoberta, virada, nova tentativa, clímax, resolução, lição prática, gancho para o próximo episódio.
- 1 conceito real de empreendedorismo ensinado pela história; o erro nasce das falhas do Carlos; clímax com decisão difícil
  e custo real; final honesto. Toda conta de dinheiro com a conferência escrita. Valores fictícios e ilustrativos.
- **CLAREZA (obrigatório):**
  1. Primeiros 20 s, nesta ordem: "Esse é o Carlos…", o que ele quer, o que está em jogo, a pergunta do episódio.
  2. Ordem cronológica; flashback só se essencial, curto e anunciado ("Doze anos antes…").
  3. Uma ideia por cena; cada cena diz onde/quando estamos e o que o Carlos quer.
  4. Cenas ligadas em voz alta: "por isso…", "então…", "mas…".
  5. Nada solto: personagem, objeto ou número explicado na hora em que aparece; no máximo 1 número por frase.
  6. A cada ~2 min o narrador relembra onde estamos ("Lembra: …").
  7. Teste: cada cena cabe em "o Carlos quer X, mas Y, então Z".
- Meta (dono, 05/12/2026): **episódio de ~10 min = 1.700 a 1.800 palavras de narração** (o ritmo v2 do Kokoro é ~175 palavras/min). Nunca episódio curto: o formato do canal é a série longa, 2 por semana.
- **Motor da série (dono):** em todo episódio o Carlos tenta um jeito novo de ganhar mais dinheiro para pagar a dívida e crescer, rumo a ficar rico. O episódio mostra a tentativa, o erro, a conta conferida e o placar mudando (`canal/placar.json`).
- **Fórmulas de roteiro (guia dos 11 agentes, igual ao cérebro):** o roteiro longo também segue GANCHO (teaser, até 30 s, com a fórmula escolhida entre 3 opções) → PROMESSA (a pergunta do episódio, dita em voz alta) → 3 a 5 BLOCOS (os atos; cada um abre com uma frase que renova a curiosidade) → CHAMADA (próximo episódio) → FECHO (lição em missões + checklist). Sem travessão na narração, sem promessa de ganho ao público, número real com fonte.
- Atualize `canal/personagem.json` (seção `episodios`) com o resumo dos 2 novos.

### 4.3 Vídeos (para cada episódio)
1. `motor/r.sh python motor/narrar_ep.py epNN` (voz **Piper cadu**, padrão do canal). Para outra voz: `VOZ=kokoro` (Kokoro pm_alex), `VOZ=faber` ou `VOZ=jeff` (Piper, CC0). Modelos Piper em `modelos/piper/`. A apresentação do Carlos (`motor/intro_ep.py`) usa a mesma voz.
2. **CENAS PELO CÉREBRO DO ESTILO (padrão a partir do EP03, aprovado pelo dono em 05/12/2026):** depois da narração, rode
   `node cerebro/longo.js epNN`. Ele lê o roteiro e o `build/timeline.json` e gera `plano.json` + `cenas.js` no estilo validado da biblioteca
   (`cerebro/biblioteca_visual/*.jpg`, skill `estilo-rota`): planos de ~2,2 s, Carlos 2D no cenário 3D (cozinha/quarto; outros lugares na grade azul),
   infográficos a partir do **Texto na tela** do roteiro (contador, conta, citação, calendário, missões, checklist), placar da dívida, abertura "EPISÓDIO N"
   e chamada "PRÓXIMO EP." no fim. Por isso o **Texto na tela** de cada cena deve listar os números e frases exatamente como devem aparecer, separados por " · ".
   Ajuste fino sem código: `episodios/epNN/direcao.json` com `{"CENA.FALA": {campos do plano}}` (ex.: `{"5.3": {"expr":"triste"}}`); rode o `longo.js` de novo.
   O `cenas.js` escrito à mão (abaixo, modelo do EP02) fica só como alternativa quando o dono pedir:
   Escreva `episodios/epNN/cenas.js` (veja `episodios/ep02/cenas.js` como modelo; use `T(c,i)` para sincronizar com a fala).
   Use só `biblioteca/` (personagens.js, cenarios.js, objetos.js, **efeitos.js**). Novos objetos → `biblioteca/cenarios.js`.
   Novo efeito sonoro: `earshot make "descrição" -o sfx/nome.wav`.
   **DINAMISMO (obrigatório, público com atenção curta):**
   - Algo novo na tela a cada 1,5–2,5 s (corte, zoom, objeto, troca de expressão/pose). Nada parado.
   - Câmera viva (punch-in nas frases fortes, pans, zoom-out para revelar). O motor já faz um punch-in automático por frase.
   - Personagens sempre reagindo: expressão e gesto mudam a cada frase; andam, pulam, apontam.
   - Palavra-chave de cada frase na tela (slam, digitação, `textoVivo`).
   - Inserts rápidos (0,5–1 s) do que é dito. Quebra de padrão a cada 20–30 s (freeze P&B, flash, glitch, cor).
   - Transições curtas e efeito sonoro em TODA ação.
   - Jeito mais barato de aplicar: no fim do `cenas.js`, uma chamada a `dinamizar(cenas,T,CX,[[cena,trecho,dt,'efeito',x,y,{opções}],…])`
     de `biblioteca/efeitos.js` (modelo pronto no fim de `episodios/ep01/cenas.js`; reações vão sozinhas na cabeça do Carlos, com som).
   - **Mínimo 2 efeitos de `biblioteca/efeitos.js` por cena**, ligados à fala: dinheiro entrando → `chuvaDinheiro`;
     perda/choque → `impacto`+`onda`+`glitch`; conquista → `confete`+`brilho`; descoberta → `reacao('!')`/`reacao('ideia')`;
     dúvida → `reacao('?')`; nervoso → `reacao('suor')`; carinho → `reacao('coracao')`; briga → `reacao('raiva')`;
     número/detalhe → `circulo`/`seta`; pressa/tempo → `velocidade`.
   - O dinamismo mostra o que a narração diz — nunca coisas soltas.
   **ÁUDIO (automático — não precisa escrever nada no cenas.js):** `produzir.sh` roda `motor/audio_auto.py epNN` depois do `--cues`.
   - **Trilha por cena:** a linha `**Emoção:**` do roteiro escolhe a faixa (tabela `TRILHA` em `motor/audio_auto.py`):
     choque/medo → `suspense`; urgência → `urgencia`; virada → `virada_epica`; orgulho/vitória → `triunfo`; dinheiro/negócio → `dinheiro_groove`;
     ternura/família → `pad_intimo`; tristeza/derrota → `melancolia`; esperança/ideia/lição → `esperanca`; mistério/dúvida → `misterio`; humor → `comedia`.
     Sem palavra conhecida → `leve_otimista`. Biblioteca: `musica/biblioteca.py` (12 faixas originais de 64 s, geradas por código).
   - **Efeitos pela fala:** palavras-chave viram efeito (dinheiro → `moeda_caixa`; pagar → `cha_ching`; perda → `wah_triste`; choque → `boom_grave`;
     telefone → `toque_celular`; pedidos/aplausos → `aplausos`; pergunta → `clique`; revelação depois de pausa ≥ 0,9 s → `impacto_seco`).
     No máximo 1 a cada 2,5 s, sem colar em efeito manual. Biblioteca: `sfx/` (54 sons, gerados com o earshot por `motor/gerar_sfx.sh`).
   - Para mudar uma regra, edite só as tabelas no topo de `motor/audio_auto.py`.
   **ESTILO V2 — OBRIGATÓRIO A PARTIR DO EP03** (técnicas de vídeo de referência analisado em `canal/referencias_video/ref_dia1_30dias.md`; nunca copiar personagem, nome, marca ou texto de outro criador).
O render liga o estilo v2 sozinho para `epNN` com NN ≥ 3 (`ESTILO=v1|v2` força). Já vêm prontos em `biblioteca/serie.js` (`const S2=require('../../biblioteca/serie')`):
   - **Cartão de série nos 3 primeiros segundos** do episódio: `a.fixos.push(S2.cartaoSerie(ini(c),ini(c)+3,{ep:N,pago,total,meses,frase,placar}))`.
     Lê o estado de `canal/placar.json`. Use `placar:false` até a cena em que a dívida é revelada (EP03); depois, `true`.
     Em seguida entra a abertura de choque (número em destaque, "RICO!", "SOBROU: R$ 0").
   - **Placar da dívida fixo no canto** nas cenas depois da revelação: `S2.placarCanto(t0,t1,{pago,total,meses})` em `a.fixos`.
   - **Legenda automática v2:** maiúsculas, contorno preto, no terço inferior, com a palavra-chave colorida por significado
     (vermelho = perda/erro/dívida/zero; verde = ganho/lucro/venda; amarelo = número e valor). Não precisa escrever nada.
   - **Fundo animado nas cenas explicativas** (quadro, balança, gráfico, conta): `C(c,{fundo:'#22293D',fundoAnimado:{cor:'rgba(255,255,255,.17)'}})`.
   - **Título de topo e missões:** `S2.tituloTopo(txt,t0,t1)` e `S2.missao(n,'META MENSURÁVEL',t0,t1)` (`a.fixos.push(...S2.missao(...))`). Lição final em "missões" numeradas, cada uma com meta numérica.
   - **Selos de texto com fundo colorido** perto do objeto descrito, 1 a 3 palavras: `S2.selo('R$ 19',x,y,t0,t1,{rot:-4})`.
   - **Ícone animado** por ideia explicativa: `S2.relogioAnimado(x,y,t0,t1,{de:[22,0],ate:[6,0]})`; `chuvaDinheiro`, `contador` e `circulo` de `efeitos.js`. Um ícone por ideia.
   - **Checklist final animado:** `S2.checklist(['ITEM 1','ITEM 2','ITEM 3'],t0,{titulo:'CHECKLIST DO DIA'})` na cena de fechamento.
   - **Marca do canal fixa** no canto (automática). **Zoom leve contínuo** e troca de expressão a cada frase (já no modo dinâmico).
   - **Ritmo da fala v2 (automático, Kokoro):** ~175 a 190 palavras por minuto, pausa curta 0,3 s entre frases, pausa longa 0,5 s só em mudança de bloco,
     pausa dramática 0,9 s só em até 3 revelações. No roteiro continue marcando [PAUSA CURTA]/[PAUSA LONGA]/[PAUSA DRAMÁTICA]; a duração vem do motor.
   - **Roteiro v2:** abrir com frase contraintuitiva ("o problema nunca foi vender pouco"); frases de até 12 palavras, uma ideia por frase, **palavra-chave no fim**;
     cada bloco tem 1 problema, 1 solução e 1 meta numérica; fechar com checklist e gancho do próximo episódio com o placar atualizado.
   - **Áudio v2:** trilhas originais (`leve`, `leve_lenta`, `tensa`, `pad`) por emoção da cena; trilha constante sob a voz; pico abaixo de −1 dBTP (QA confere).
   - **Partes verticais (TikTok/Facebook):** mesmo ritmo, legenda no terço inferior com palavra-chave colorida, sem marca d'água de outras plataformas.
   - **Verificação:** `motor/qa_video.py` e a revisão visual conferem que o cartão, o placar, a legenda colorida e os selos aparecem e não cobrem o rosto do Carlos.
**ESTILO E EDIÇÃO — checklist completo (tudo já combinado com o usuário):**
   - Tudo no traço palito: Carlos, elenco, personagens novos, objetos e cenários (contorno preto grosso, fundo creme,
     1 cor de destaque). Nada de foto, nada de outro estilo.
   - Personagem que aparece pela primeira vez entra com **plaquinha do nome** ("DONA LÚCIA · MÃE").
   - Um elemento novo por frase, entrando na hora em que a frase fala dele (nada aparece antes da hora nem tudo junto).
   - Números importantes em texto grande com slam + tremida de tela; perdas em vermelho, ganhos em verde.
   - Virada da história: freeze em preto e branco + arranhão de disco (`risco`) ou glitch.
   - Flashback: filtro sépia + cartão "X ANOS ANTES" (curto e anunciado).
   - Trilha: automática pela emoção (ver ÁUDIO acima). Use **silêncio** no momento de maior tensão do clímax (`silencios` na cena).
   - Legendas automáticas embaixo; trechos marcados com [ÊNFASE] saem em amarelo.
   - Textos e balões nunca cortados na borda nem cobrindo rostos (confira na contact sheet).
   - Final de todo episódio: cartão "PRÓXIMO EP." no canto, com o dia (segunda/quarta/sexta).
3. QA antes do render: `motor/r.sh node motor/render.js epNN --quadros t1,t2,…` (16 quadros espalhados; com o cérebro, compare com `cerebro/biblioteca_visual/*.jpg`) — e depois do render `bash cerebro/conferir.sh epNN` (1 quadro por cena) → contact sheet 4x4 a 480x270
   (`motor/r.sh ffmpeg -loglevel error … tile=4x4`). Olhe só a contact sheet; corrija sobreposições e textos cortados.
4. `motor/r.sh ./motor/produzir.sh epNN` (o próprio script já passa cada etapa pelo RTK) → `episodios/epNN/epNN.mp4`. Confira duração e volume (−14 LUFS ±1).
5. Thumbnail: nova entrada em `motor/thumb.js`; `motor/r.sh node motor/thumb.js epNN`. Regras (pesquisa: emoção forte na thumb
   ↑ views — J. Business Research 2024; rostos e destaque do fundo são comuns nos vídeos que mais explodem — vidIQ 2026):
   - O momento MAIS CHOCANTE e verdadeiro do episódio, o mesmo da virada do título (título e thumb se completam, não repetem).
   - **Carlos grande, com expressão extrema** (desespero, choque, raiva, euforia), ocupando ~40% da imagem.
   - **Um número em reais** grande (perda em vermelho, ganho em verde) e **no máximo 3 palavras**.
   - **Contraste:** fundo simples e de cor oposta ao sujeito; o Carlos e o número precisam "saltar" mesmo em miniatura.
     O `thumb.js` gera também `thumb_mini.jpg` (320x180, tamanho real no celular): olhe só ela; se não der para
     entender em 1 segundo, simplifique.
   - **Lacuna:** mostre o problema (o "o quê"), nunca a solução (o "porquê").
   - 1 elemento de contexto no máximo (marmita, celular, conta), nada de poluição visual.
   - **Canto inferior direito livre:** a duração do vídeo cobre essa área (no SVG 1920x1080, nada importante em x > 1650 e y > 930).
   - Antes de desenhar, escreva 3 conceitos (elemento principal, expressão do Carlos, texto de até 4 palavras que não repete o título, 2 cores de contraste) e escolha 1.
6. `episodios/epNN/publicacao.json` no formato do ep02: título, `palavra_chave` (o que o público digita na busca, ex.: "como calcular preço"), descrição com capítulos e tags.
   **SEO (guia dos 11 agentes):** as 2 primeiras linhas da descrição = a promessa do episódio + a palavra-chave; no máximo **5 tags** (só variação de grafia e erro comum); capítulos começando em 0:00, pelo menos 3, crescentes, cada um com 10 s ou mais. Palavra-chave nas 5 primeiras palavras do título quando couber sem matar o choque.
   Nas 10 opções de título, anote o ângulo de cada uma (curiosidade, número, erro, comparação, prazo ou história) e, nas 3 melhores, o risco de prometer mais do que o vídeo entrega.
   Depois `motor/r.sh python motor/capitulos.py epNN <cenas que abrem capítulos>`.
   **TÍTULO DO YOUTUBE (regra do usuário):** no máximo **60 caracteres** (confira com `python3 -c "print(len('título'))"`).
   O título precisa: dar um **choque**, criar **curiosidade**, mostrar que aquilo é de **extrema importância**,
   **chamar a atenção** e ser **interessante de ver**. Escreva 10 opções, dê nota de 0 a 10 em cada um desses 5 critérios
   e escolha a de maior soma. **Ferramenta:** escreva as 10 opções em `episodios/epNN/titulos.txt` (uma por linha) e rode
   `python3 motor/titulos.py episodios/epNN/titulos.txt` (nota 0–100 pelas regras do canal, inspirada no score do
   yt-metadata-studio). Escolha uma opção com nota ≥ 85 que seja fiel ao episódio e use os padrões de `titulos_referencia.md`. Use o fato mais forte e verdadeiro do episódio (número, perda, virada); nada de promessa
   falsa. Tom **emocionante**: virada, contraste ou perda que faz a pessoa sentir algo.
   **MAIÚSCULAS ESTRATÉGICAS:** 1 a 3 palavras em CAIXA ALTA, sempre na parte que dá o choque ou a virada
   (nunca o título inteiro). Use reticências "…" para criar suspense antes da virada.
   **DINHEIRO E RISCO NO TÍTULO (regra do usuário):** o título fala de dinheiro (valor em reais, lucro, prejuízo,
   faturamento, dívida) e/ou do risco que o Carlos correu (foi demitido, largou a CLT, arriscou o acerto, apostou tudo).
   Use o fato do episódio a nosso favor: "quem arriscou" + "o que aconteceu com o dinheiro".
   **FÓRMULA BASEADA EM PESQUISA (positivo + virada negativa):** o que mais atrai é intensidade emocional, contraste e
   informação incompleta. Estrutura: [desejo/ganho/risco positivo] + "…" + [virada negativa: perda, erro, problema],
   sem revelar o porquê (o porquê é o vídeo). Palavras de perda/tristeza ("perdeu", "prejuízo", "quebrou", "no vermelho")
   puxam mais clique que palavras de raiva ou medo. Valor em reais sempre que possível. Nunca entregue a solução no título.
   Fontes: Robertson et al., Nature Human Behaviour 2023 (Upworthy, 105 mil manchetes: palavra negativa ↑ cliques);
   Journal of Business Research 2024 e Internet Research 2020 (YouTube: emoção intensa ↑ views; título informativo demais ↓).
   Exemplos aprovados: "DEMITIDO, arriscou R$ 3.100 num negócio… e PERDEU DINHEIRO" (57) ·
   "Faturou R$ 5.700 numa MANHÃ… e PERDEU DINHEIRO no mesmo dia" (59).

### 4.3a Elementos novos e cenário 3D (05/12/2026)
- **Elementos 2D** em `biblioteca/serie.js` (da referência `biblioteca/referencias/dia1_30dias/`): `etiquetaRiscada`, `cardBarras`, `calendario`, `proibido`, `zzz`, `bolhas`, `noite` (o mesmo cenário à noite), `pop`. Expressões novas em `biblioteca/personagens.js`: `dormindo`, `exausto` (olheiras), `preocupado`, `animado` e `confiante` (bochechas). Use onde a cena pedir.
- **Cenário 3D com personagens 2D por cima** (`biblioteca/cenario3d.js`, three.js 0.158 MIT em `biblioteca/vendor/`): na cena, `fundo3d:{cena:'cozinha'|'quarto', mov:'dolly'|'pan'|'orbita'|'sobe'|'parado', luz:'dia'|'noite'}`; ponha uma sombra (elipse escura) sob cada personagem. Exemplo: `episodios/demo3d/`. Custa ~0,24 s por quadro (cerca de 20 min a mais por episódio com 3 workers). **Aprovado pelo dono em 05/12/2026: padrão em todos os episódios, via `cerebro/longo.js`.** Render de um episódio de ~8–10 min: ~25–35 min com 3 workers.

### 4.3b Camada de edição profissional (HyperFrames) — OPCIONAL, animação e edição lado a lado
Por padrão o render do motor já desenha tudo (v2). A camada HyperFrames troca o desenho de textos de destaque, contadores, legenda e marca por HTML+GSAP, mais nítido e animado.
- **Regra de ouro: cada elemento é desenhado em UM lugar só.** O render roda com `CAMADAS=base` (sem `txt`, `contador`, legenda e marca) e `motor/hf_edicao.js` gera a camada de edição do MESMO `cenas.js`. Nunca somar um texto da animação com um texto da edição.
- Comando: `motor/hf_edicao.sh epNN [ini_s fim_s]` → `episodios/epNN/build/video_hf.mp4` (sem áudio). Depois: `HF_VIDEO=episodios/epNN/build/video_hf.mp4 motor/finalizar.sh epNN`.
- Licença e limites: `motor/hf_modelo/LEIAME.md` (GSAP "no charge", não MIT). Roda em CPU; custa tempo extra de render (cerca de 1 a 2 vezes). Só ligar quando o dono do canal aprovar.
- O portão de qualidade (4.6) e a revisão visual valem igual para o vídeo com a camada de edição.

### 4.4 Partes verticais (TikTok/Facebook): regra do dono
**As partes são o próprio episódio, em sequência, até completá-lo. Nunca trechos aleatórios, nunca resumo, nunca um "melhores momentos".**
- Parte 1 começa em 0:00; cada parte começa exatamente onde a anterior terminou; a última vai até o fim. Postar na ordem (Parte 1, 2, 3…) até o episódio completo.
- Cada corte cai numa pausa entre falas, em momento de suspense (nunca no meio de frase). Cada parte começa numa frase nova e termina em frase completa.
- Depois de `cortes.py` e `vertical.py`, rode `python3 motor/qa_partes.py epNN`: confere cobertura de 100%, sem lacuna nem sobreposição, corte em pausa, duração dos arquivos e máximo de 180 s por parte (limite da Seção 2). Reprovado = não agendar.
- Na agenda, o número da parte tem que crescer com a data (`epNN-p1` na primeira data, `p2` na seguinte…). Conferir antes de dar push.
- Cada ep: N = 4 (1º e 2º ep) ou 6 (3º ep), conforme a Seção 2, e rode `python motor/cortes.py epNN N 180` (teto de 180 s por parte; parte acima de 90 s vai como `facebook_tipo` = 'post', pois reel só até 90 s) (saída completa: preciso dela para as legendas) e `motor/r.sh python motor/vertical.py epNN <número do ep>`.

### 4.5 Agenda (acrescente em `agenda.json`, sem mexer nos itens antigos)
- YouTube: 1º ep na segunda T 18:00; 2º ep na quarta T+2 18:00; 3º ep na sexta T+4 18:00 (`texto` = descrição; `titulo` do publicacao.json).
- Partes conforme a Seção 2 (dias e horários por quantidade de partes no dia). Cada parte gera 2 itens com o MESMO vídeo e textos DIFERENTES, escritos a partir do que
  acontece naquela parte (ver `cortes.json`):
  - tiktok: `titulo` curto e chocante (≤ 70 caracteres) + `texto` com "Parte X/N" e hashtags.
  - facebook: `texto` mais longo, com pergunta para comentários, "Parte X de N" e quando sai a próxima;
    `facebook_tipo` = 'reel' se a parte tiver até 90 s, senão 'post'.
- URL dos vídeos: `https://raw.githubusercontent.com/mateusestudodeia-cyber/rota-do-empreendedor/main/<caminho>`.
- Ids: `epNN-youtube`, `epNN-pX-tiktok`, `epNN-pX-facebook`.

### 4.5b Ciclo de automelhoria (depois de cada render, antes do QA)
1. `.venv/bin/python motor/ciclo_melhoria.py epNN <rodada>` → `canal/melhorias/epNN_rodadaN.md` (pontos com minuto: quadros vazios, escuros, cinza, parados).
2. O Claude confere cada ponto **com os quadros** (o detector erra: ver `canal/melhorias/`). Falso positivo não se corrige.
3. Corrige só os pontos reais, no trecho exato (cenas ou roteiro), renderiza e registra antes/depois no mesmo relatório.
4. Máximo 2 rodadas por vídeo. Depois, QA (4.6).
5. Métricas reais do YouTube (retenção) entram no ciclo quando o dono do canal enviar as curvas.

### 4.6 Publicar (somente depois do QA)
**Portão de qualidade obrigatório antes de qualquer postagem ou agendamento** (vale para todo vídeo, a partir do EP01 final):
1. `motor/finalizar.sh epNN` (áudio em duas passagens e limitador de pico).
2. `python3 motor/qa_publicacao.py episodios/epNN` (título ≤ 60, número do título falado nos primeiros ~30 s, ≤ 5 tags, capítulos válidos, thumb 1280x720 < 2 MB). Reprovado = corrigir antes de agendar.
2b. `python3 motor/qa_video.py epNN` → `canal/qa/epNN.md`. Reprovado = não publicar. Corrija e refaça.
   Checa formato, loudness (−16 a −13 LUFS), pico, textos com menos de 0,8 s (`motor/auditar_textos.js`) e compreensão da narração
   (transcrição em blocos de 120 s; abaixo de 50% reprova, entre 50% e 75% vira atenção e a lista de trechos deve ser ouvida).
3. **Revisão visual obrigatória:** abra as folhas `episodios/epNN/build/qa/folha_*.jpg` com Read. Confira texto legível e no tempo da fala,
   nada cortado na borda, nada cobrindo o rosto do Carlos, quadro vazio sem motivo, cena repetida sem avanço.
4. Só então: `rtk git add`, commit e push; depois a agenda.

`rtk git add -A`, `rtk git commit` e `rtk git push` na `main`. Confirme que um vídeo novo responde pela URL raw (HTTP 200/206).

## 4F. Guia "Documentário animado no Claude Code" (fabiano.app, 01/12/2026), aplicado à série — OBRIGATÓRIO a partir do EP03
> **REGRA DE OURO (dono, 05/12/2026):** aqui **não se conta fato histórico**. O vídeo é a **história do Carlos vivendo o empreendedorismo**: ele tenta ganhar mais dinheiro e construir riqueza. Cada episódio mostra uma forma nova de ganhar dinheiro (ou o próximo passo da atual), com coisas acontecendo em volta dele (família, clientes, banco, concorrentes), um desafio, uma superação e um aprendizado. No fim, ele está um degrau mais perto (ou mais longe) do futuro de riqueza que quer. Tudo do guia abaixo é **ferramenta a serviço dessa história**:
> - A pesquisa só checa os **conceitos reais que o Carlos aprende no caminho** (MEI, nota, juros, contrato), para a lição sair certa. A pesquisa não vira aula nem documentário.
> - Os 6 blocos do guia são os **atos da aventura do Carlos**, não uma linha do tempo de fatos.
> - Os inserts (jornal, quadro, linha, mapa) mostram o **mundo do Carlos**: o passado da família dele, o dinheiro dele, as rotas do negócio dele. São sempre ficção declarada.
> - O narrador conta **o que o Carlos vive e sente**, no presente da história. Nunca vira professor falando de fora.

O guia é para documentário de fatos; a nossa série é ficção que ensina conceitos reais. Por isso: a história segue `canal/arco.md`, e **todo conceito real** passa por pesquisa e checagem.
1. **Pesquisa e checagem (prompts 2 e 3), antes do roteiro:** liste os conceitos reais do episódio (lei, imposto, teto, regra de banco, juros) e salve em `episodios/epNN/pesquisa.md` no formato do `episodios/ep03/pesquisa.md`. Cada afirmação precisa de fonte 1 + fonte 2 independente e de um status (confirmado, [NÃO CONFIRMADO] ou [DIVERGÊNCIA]). Confira a unidade e a moeda. A tabela termina em "Pode entrar no roteiro" e "Fica de fora". O que não foi confirmado sai do roteiro ou entra atribuído ("em geral", "segundo o contador"). Busca: WebSearch, ou Composio se a conexão do Tavily existir.
2. **Molde de roteiro (prompt 4) em escala de 10 min, ~1.750 palavras.** Os 6 blocos do guia se sobrepõem aos nossos atos:
   - Gancho, até 110 palavras: abre no momento mais tenso da vida do Carlos ou no número de dinheiro mais forte e termina numa pergunta ("ele vai conseguir?").
   - Contexto, ~230: onde o Carlos está agora, quanto ele tem e deve, e a nova forma de ganhar dinheiro que ele quer tentar.
   - Subida, ~350: o Carlos tenta, faz as contas e vende; os 2 ou 3 números do negócio dele.
   - Virada, ~430: o desafio que acontece em volta dele (cliente, banco, família, concorrente). É o bloco com mais cenas.
   - Consequência, ~430: quanto custou ou rendeu, e o que ele aprende (o conceito real checado em `pesquisa.md`).
   - Fecho, até 200: a superação, o placar de riqueza dele (subiu ou caiu), a lição em missões para quem assiste e a próxima tentativa no próximo EP.
   Números por extenso do jeito que se fala, siglas explicadas na 1ª vez, uma ideia por frase, interpretação marcada como interpretação.
3. **Vozes (passo 10):** as 3 vozes pt-BR do Kokoro estão em `canal/vozes/` (amostras a 1,0 e 0,9). O narrador é sempre `pm_alex`. Cada fala de personagem leva `[VOZ: nome]` antes do travessão, e o mapa de vozes fica em `canal/vozes.json`: Dona Lúcia e Bia com `pf_dora`; Henrique, Jairo, Tiago e banco com `pm_santa`, cada um numa velocidade diferente. Personagem novo entra no `vozes.json`. O diretor (`cerebro/longo.js`) mostra na tela quem está falando. Depois da narração, ouça os trechos com nome, sigla e número; se a voz errar, escreva do jeito que se fala e narre de novo.
4. **Estilos do guia como inserts:** escreva no **Texto na tela** do roteiro, com prefixo, e o diretor monta o insert. A amostra está em `cerebro/biblioteca_visual/estilos_guia.jpg`.
   - `QUADRO: ✉️ ENVELOPE, 🏦 BANCO, ⭕ V?`: quadro de investigação, para o mistério da série.
   - `MANCHETE: TEXTO | DATA: 12 ANOS ANTES`: arquivo de jornal, sempre com manchete escrita por nós e jornal fictício.
   - `LINHA: R$ 30.000 > R$ 48.000`: infográfico de dinheiro (dívida e juros em vermelho, lucro em verde).
   - `ROTA: 🏠 COZINHA > 🏭 FORNECEDOR > 🏢 CLIENTE`: mapa de rotas, para entregas e expansão.
   - `TIRAS: FRASE / FRASE`: recorte de papel, para regra ou lição.
   O guia tem mais 5 estilos que não combinam com a série e não se usam: cartoon de elenco (já é o nosso palito), batalha 3D, isométrico de época, espaço e o bonecos de palito "puro" de fundo branco. Número real na tela leva `fonte` no plano (rodapé "Fonte: …").
5. **Revisão antes de publicar (prompt 11):** `bash cerebro/revisao.sh epNN` confere o formato (h264 1920x1080 30 fps), o volume (−14 LUFS, pico < −1 dBTP) e se os números da tela existem no roteiro, e gera as folhas de 10 em 10 s para o dono. O Claude olha só a folha por cena (`cerebro/conferir.sh`).
6. **Pacote do YouTube (prompt 12):** `node cerebro/pacote.js epNN` gera `legenda.txt` (para a sincronização automática de legendas do YouTube), 3 Shorts de ~60 s com início e fim, a marcação de uso de IA (**Não**: animação não realista e voz que não imita pessoa real) e as fontes do `pesquisa.md`, que vão para o fim da descrição.
7. **Música:** as trilhas são nossas, geradas por código e sem direitos de terceiros. Faixa da Biblioteca de áudio do YouTube só se o dono baixar e salvar em `musica/`, preferindo o filtro "Atribuição não é necessária".
8. **Correção que se repete** (cor, pronúncia, tamanho de texto) vira regra anotada no `CLAUDE.md` ou neste arquivo, para não errar de novo.

 e ciclo de melhoria (após cada render; sem API paga)
- **Percepção:** `motor/percepcao/avaliar.sh epNN 40` → `episodios/epNN/build/avaliacao/` (quadros em `frames/` com `t=` e
  transcrição local em `report.md`). Usa o watch-skill (gAmUssA, MIT), transcrição whisper.cpp local, sem GPU e sem API.
  Pré-requisitos: `whisper-cli` em `~/.local/bin` e `modelos/ggml-base.bin` (ver `motor/percepcao/INSTALACAO.md`).
- **Assistir:** abra os quadros com Read (em lotes, ou em folhas `tile` de 20–40 quadros) e leia a transcrição com tempos.
- **Avaliar:** siga `canal/avaliacao_psicologica.md` e escreva `canal/avaliacoes/epNN.md`: fato observado × interpretação,
  minuto em cada problema, princípio psicológico (atenção, carga cognitiva, Gestalt, curiosidade, emoção). Não avalie por duração ou número de cortes.
- **Melhorar:** para cada problema, mude o código ou o roteiro responsável (trecho exato), renderize de novo e assista de novo,
  comparando com a versão anterior. **Máximo 2 rodadas automáticas por vídeo.** Não mexa no que já funciona.
- **Alerta de pronúncia:** palavra mal transcrita é sinal para ouvir o trecho, não prova de erro da voz.

Estética padrão do canal: ver `canal/estetica.md` (abertura de choque, Kokoro, trilhas originais, efeitos automáticos, quadros explicativos). Vale para todo episódio.

## 4B. Retenção e viralização (psicologia da atenção — aplicar em TODO roteiro, edição, título, thumb e parte)
Base: lacuna de curiosidade (Loewenstein: a mente quer fechar uma pergunta aberta), ciclos abertos (efeito Zeigarnik),
novidade/surpresa prendem a atenção, emoção aumenta memória e compartilhamento, e os primeiros 15–30 s decidem quem fica.
Nada disso garante viralizar — aumenta a probabilidade. A prova real são as métricas (ver 4C).
1. **Gancho em 3 camadas nos primeiros 5 s:** fala (choque ou pergunta), imagem (algo se movendo/expressão forte) e
   texto na tela (a frase-choque). Sem logo, sem "olá, pessoal", sem introdução.
2. **Pergunta central do episódio dita até 20 s** ("pra onde foi o dinheiro?") e respondida só no final.
3. **Ciclos abertos em cadeia:** antes de fechar uma pergunta, abra a próxima. A cada 60–90 s um **re-gancho** falado
   ("mas o pior ainda estava por vir…", "e foi aí que tudo mudou").
4. **Ciclos de gancho → entrega:** toda promessa feita é cumprida dentro do vídeo (promessa sem entrega derruba a retenção).
5. **Emoção alta e variada:** alterne tensão e alívio (montanha-russa). Pelo menos 1 momento de vergonha/medo,
   1 de raiva justa ou injustiça, 1 de alívio/vitória por episódio. Rostos com expressão forte nos picos.
6. **Stakes concretos e pessoais:** dinheiro com número, a família do Carlos, o medo de virar o pai. Nunca abstrato.
7. **Identificação:** situações que o público vive (CLT, demissão, fiado, preço, dívida, família). O espectador deve pensar
   "isso é comigo".
8. **Surpresa a cada cena:** algo que o público não previu (erro de previsão). Evite o óbvio; plante pistas antes.
9. **Ritmo:** frases curtas na narração; corte ou mudança visual a cada 1,5–2,5 s; nenhuma pausa sem imagem nova.
10. **Final que puxa o próximo:** cliffhanger forte nos últimos 15 s + cartão do próximo episódio.
11. **Título + thumbnail coerentes** com o primeiro minuto (o que o título promete aparece logo no começo).
12. **Partes de TikTok/Facebook:** escolha os pontos de corte num **momento de suspense** (pergunta aberta ou virada),
    ajustando `cortes.json` em até ±15 s do corte automático e rodando `vertical.py` de novo. A parte deve começar com
    uma frase que funcione sozinha. Legenda das partes: abra com o choque daquela parte, termine com uma pergunta.
13. **Comentários:** cada episódio termina com uma pergunta concreta para o público responder (gera engajamento).

## 4D. Fala que prende (ritmo, pausas e clareza da narração)
A narração é um instrumento de atenção. Escreva o texto para o OUVIDO, não para leitura.
**Clareza**
1. Frases curtas: ideal ≤ 18 palavras por trecho entre pausas (o `narrar_ep.py` avisa acima de 22). Uma ideia por frase.
2. Ordem direta (quem faz o quê). Evite frases intercaladas, "o qual", "cujo", voz passiva.
3. Palavras do dia a dia, como se fala no Brasil ("pra", "tá", "a gente"). Nada de jargão sem explicar na hora.
4. Números sempre por extenso e arredondados quando der ("quase dois mil e quinhentos"); nunca "R$" ou siglas no texto falado.
5. A palavra mais importante vai no **fim da frase** (é onde o ouvido presta atenção): "…e no fim do mês, sobrou: **nada**."
6. Evite palavras estrangeiras e trava-línguas (o Kokoro pronuncia mal); troque por equivalentes em português.
**Ritmo (variação = atenção; voz uniforme = sono)**
7. Alterne: trechos de ação com `[RITMO: ACELERADO]` (fala mais rápida), explicações com `[RITMO: NORMAL]`,
   emoção e revelação com `[RITMO: LENTO]`. Nunca mais de ~40 s no mesmo ritmo.
8. `[TONALIDADE: TENSA]` deixa a fala um pouco mais contida; `[TONALIDADE: ÍNTIMA]` mais devagar e próxima;
   `[TONALIDADE: INSPIRADORA]` um pouco mais viva. `[ÊNFASE]` desacelera a frase que precisa pesar.
9. Sequências em três batidas ("Gás. Embalagem. Fiado.") criam ritmo e são fáceis de lembrar.
**Pausas (a pausa cria a expectativa; a revelação vem logo depois)**
10. `[PAUSA CURTA]` (0,3 s) entre frases ligadas; `[PAUSA LONGA]` (0,7 s) quando muda o assunto ou para deixar algo pesar.
11. `[PAUSA DRAMÁTICA]` (1 s) **imediatamente antes** de uma revelação, número chocante ou virada — e no máximo
    3 por episódio (se usar demais, perde o efeito).
12. Pergunta ao público + pausa antes da resposta ("Sabe quanto sobrou? [PAUSA DRAMÁTICA] Nada.") — puxa a atenção de volta.
13. Nunca uma pausa "vazia": durante toda pausa a imagem muda ou algo se mexe (ver 4.3).
**Pontuação que o Kokoro entende**
14. Ponto final = fim firme; vírgula = respiração curta; "…" = suspense; "?" = entonação de pergunta; "!" = energia.
    Use isso de propósito: a pontuação é a direção de voz do Kokoro.

## 4C. Aprender com os números (todo domingo, antes de escrever os roteiros)
- Rode `motor/r.sh python3 motor/pesquisa_titulos.py` (a tabela fica em `canal/titulos_referencia.md`; leia o arquivo com `rtk read`) (lógica do HookLab: vídeos que explodiram em canais BR de negócios/dinheiro,
  outlier = views ÷ mediana do canal, só feeds públicos e gratuitos do YouTube). Leia a tabela de `canal/titulos_referencia.md`
  e anote 3 padrões de título/tema que estão funcionando (nunca copie títulos de outros canais).
- Se o Buffer permitir, consulte as métricas da semana anterior (`get_aggregated_post_metrics` e posts com mais alcance).
- **Análise do YouTube (se o conector Composio estiver nesta sessão; a rotina das 07:41 hoje não tem):** `YOUTUBE_LIST_CHANNEL_VIDEOS` + `YOUTUBE_GET_VIDEO_DETAILS_BATCH` (views, likes, comentários). Use só números lidos, nunca estime. Diagnóstico quando houver CTR e retenção (arquivo do YouTube Studio entregue pelo dono): CTR abaixo da média do canal e retenção acima = problema de título/thumb (trocar a thumb); CTR acima e retenção abaixo = o vídeo não cumpre a promessa ou o gancho é lento; os dois abaixo = tema; os dois acima = formato para repetir. Compare só com a média do próprio canal. Atualize os números em `canal/perfil-do-canal.md`.
- Registre em `canal/aprendizados.md` (curto): o que teve mais alcance/engajamento e por quê (tema, título, gancho).
- Use isso para escolher os temas, títulos e ganchos da nova semana. Se não houver métricas, registre "sem dados".

## 4F. Regras fixas de tela e personagem (DONO, 13/12/2026)
- **Legenda:** só o que está sendo falado, palavra por palavra, na hora em que é falada. Nunca uma frase inteira ou um bloco de texto na tela para o público ler.
- **Painel de texto do cenário** (dívida, caixa, patrimônio, dia): pode ficar na tela.
- **Boca do personagem:** só se mexe enquanto a voz dele está tocando. Em silêncio, a boca fica parada. Implementado em `motor/render.js` (`falaAgora`) e `biblioteca/personagens.js` (expressão `falando`).

## 4G. Abertura, trilha por emoção e final (DONO, 14/12/2026)
- **[SUBSTITUÍDA pela 4H, 15/12/2026 — não usar teaser antes da apresentação]** Abertura em 3 tempos: (1) TEASER de 5 a 8 s com o momento mais forte da história, com a frase "Veja só o que aconteceu…" ou equivalente, sem apresentação; (2) apresentação do Carlos em fundo branco, curta, que fala o nome do canal e a promessa do episódio; (3) a história começa. Nunca ir direto da apresentação para a trama sem teaser antes.
- **Regra absoluta (DONO, 14/12/2026): a música sempre retrata a emoção que se quer que a pessoa sinta naquele momento.** Nunca usar trilha por padrão ou por costume.
- **Trilha pela emoção do momento:** teaser e perigo = `tensa` ou `urgencia`; mistério e investigação = `suspense` ou `misterio`; decisão difícil = `pulso_tenso`, com silêncio antes da escolha; alívio e resolução = `esperanca` ou `leve_otimista`. A trilha troca quando a emoção troca.
- **Final com escolha obrigatória:** o último bloco traz `ESCOLHA: opção A / opção B` (cartão na tela, duas opções defensáveis) e a pergunta "E você?". Isso está no `canal/metodo_roteiro.md` (item 8) e o motor já desenha o cartão (`cerebro/longo.js`). Nenhum episódio sai sem ele.
- Estas três regras valem para o próximo episódio produzido (EP05 em diante).

## 4H. Padrão APROVADO pelo dono (15/12/2026) — abertura, passagem para a trama e boca ("gostei de tudo")
Referência aprovada: a abertura do EP04 (introdução de fundo branco → corte seco para a cena da história com painel "DIA N") e os testes `gancho_v12_chamativo.mp4` e `ep04_40s_boca_pausas.mp4`. Vale para TODO episódio a partir do EP05.
1. **Introdução de fundo branco, primeiro:** Carlos aparece em fundo branco, se apresenta ("Oi, eu sou o Carlos, e esta é a Rota do Empreendedor.") e, na mesma introdução, **solta as informações chamativas do episódio** (ex.: o valor da dívida, o prazo, a frase de impacto como "Quem tem pressa paga duas vezes."), sempre **em primeira pessoa** (ele fala da própria história: "eu devia…", "a escolha que eu fiz…") e termina engajando ("Fica comigo até o final…").
2. **Depois, a passagem para a trama:** corte seco para a primeira cena da história (cenário 3D, painel DIA N/DÍVIDA/FALTAM/CAIXA/PATRIMÔNIO) e a narração começa. Sem teaser antes da apresentação.
3. **Boca do personagem:** só mexe enquanto a voz DELE está tocando e **para em cada pausa da voz** (vírgulas, respiros, entre frases); no silêncio fica fechada e parada. Os intervalos vêm da energia do próprio áudio (`intervalosVoz` em `motor/render.js`); na apresentação do Carlos a expressão é sempre a de falar (`exprDe`). Commits `e6456d4` e `b91d629`.
4. **Música pela emoção** (regra absoluta da 4G): `leve_otimista` na apresentação, `suspense`/`tensa` na trama, trocando conforme a emoção da cena; abaixa sob a voz (ducking).
5. **Final:** cartão ESCOLHA ("A ou B?") + "E você?", como na 4G.
6. **Legenda:** o clipe aprovado tem as legendas em frases coloridas (palavra-chave colorida), como no EP04 publicado. A regra de palavra por palavra (4F) foi usada nos testes de abertura; o dono ainda não decidiu qual vale para o episódio completo — perguntar antes do EP05.

## 4E. Guia de viralização (pesquisa de 10/12/2026 — aplicar em TODO título, thumb, roteiro, edição, descrição e parte)
Detalhes e fontes em `docs/guia_viralizacao.md`. Cada regra tem a confiança da fonte: [P] primária, [S] secundária, [NC] não confirmada (aplicada como teste, medida nos números do canal).
**Ordem de produção (MrBeast, memo vazado [S]):** título → miniatura → lista de cenas → gravação. O título e a miniatura são definidos antes do roteiro.
**Título:** curto (até ~50 caracteres); promete algo concreto que o vídeo entrega [P: título preciso]; desperta uma pergunta que só o vídeo responde [S, Muller]; "I Survived" > "I Spent" [S]; exagere a promessa no rascunho e recue até o ponto em que ela ainda é verdadeira [S]; caixa-alta e emojis com moderação [P]; "How I" em vez de "How to" [NC].
**Miniatura:** legível de relance no feed [S]; texto de 3 a 5 palavras, alto contraste [S]; título e miniatura se completam sem repetir [S, Muller "double barrel"]; uma ideia só; nada na frente do personagem (regra do dono); testar uma variação e comparar CTR [P].
**Primeiros 30–60 s:** a promessa da embalagem aparece logo no início [S]; promessa de enredo + promessa de propósito nos primeiros 30 s [S, MrBeast]; mostrar o desfecho cedo e construir a tensão até ele [S, Rober]; começar pelo equívoco comum ou pelo acessível e deixar o difícil para depois [S, Muller]; "5 segundos para não sair" [NC].
**Ritmo e edição:** sem momentos mortos [S]; cada corte se justifica [S, Rober]; escalada de apostas e re-engajamento por volta dos 3 e 6 min [S, MrBeast]; desacelerar, deixar as cenas respirarem e gritar menos [S, MrBeast, 2024].
**Emoção:** cada episódio precisa causar uma emoção clara (espanto, humor ou indignação) [S, Rober]; confrontar a ideia errada do público, não só confirmá-la [S, Muller].
**Final:** recompensa logo após o clímax, sem despedida longa [S].
**Descrição e tags [S, blogs de SEO]:** palavra-chave principal na primeira frase, e as primeiras ~150 caracteres são as que aparecem nos resultados; 150 a 300 palavras com capítulos; 10 a 15 tags, até 500 caracteres no total.
**Após publicar:** checar CTR nas primeiras 24 h, separado por Home e Inscrições [P]; se o CTR ficar abaixo da média do canal, testar outra miniatura ou título; comparar sempre com a média do próprio canal, não com benchmarks de terceiros [S]; responder comentários nas primeiras horas [S].
**Não tratar como regra:** CTR de 3 a 10% como benchmark; "80% do ranking nas 48 horas" [NC]; a história do título do Veritasium trocado após conversa com o MrBeast [NC].

## 5. Regras gerais
- **EP01 e EP02 não mudam nas redes** (agenda e vídeos já agendados ficam como estão; não trocar arquivos nem textos). O estilo v2 e todas as melhorias valem a partir do **EP03 e EP04**, produzidos no domingo 06/12; as partes de TikTok e Facebook deles saem a partir da terça 08/12 já com tudo (ritmo, legenda colorida, cartão e placar, selos, fundo animado, checklist, trilhas e efeitos).
- Partes verticais do EP03 em diante: continuam no quadro vertical da marca (vídeo 16:9 no centro), mas já carregam o estilo v2 dentro do vídeo. Vídeo vertical nativo (1080×1920) é uma melhoria futura, só com aprovação do dono do canal.
- Nada pago. Nada inventado como fato real (histórias e valores são fictícios e ilustrativos).
- Não alterar episódios já publicados. Não mexer em posts já agendados.
- Se algo falhar, não improvise outra solução arriscada: registre no relatório o que falhou e onde.

## 6. Relatório curto (no fim de toda execução)
- Postagem: o que foi agendado hoje (rede, horário) ou "nada para hoje"; erros.
- Domingo: títulos dos 3 episódios, durações, nº de itens adicionados à agenda; problemas.
- Domingo (thumbs): a thumb de cada episódio novo é aplicada pela tarefa separada de segunda, quarta e sexta 18:40 (regra 3.6); no relatório, só diga qual thumb foi aplicada e em qual vídeo (ou o erro).
