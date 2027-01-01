# HANDOFF — Rota do Empreendedor: tudo o que foi feito, como fazer e o que falta

Documento de continuidade para outra IA (ou pessoa) assumir a produção sem perder contexto.
Escrito em 01/01/2027 (horário de São Paulo). Leia inteiro antes de agir.

> **ATENÇÃO — datas:** hoje é 01/01/2027. As datas do calendário antigo já passaram
> (EP05 estava para 28/12/2026; EP06 para 30/12/2026). Antes de agendar qualquer coisa, refaça o
> calendário a partir da data real de hoje e **confirme com o dono**. Nada foi publicado nem agendado.

---

## 1. O que é o projeto

- **Canal:** "Rota do Empreendedor", série em português do Brasil sobre empreendedorismo.
- **Personagem principal:** Carlos, boneco de palito (stick figure) 2D sobre cenário 3D.
  Coadjuvantes recorrentes: dona Lúcia (mãe), pai (bilhete "não assina sem ler"), Nina e outros,
  conforme o episódio.
- **Formato:** episódio longo (~10 min, alvo 1.700–1.800 palavras de narração) + partes verticais
  de até 180 s para TikTok e Facebook.
- **Dono:** um único dono do canal (identificado na conversa pelo nome de conta do Claude).
  Trate tudo que souber sobre ele como privado; não o exponha em requisições externas.
- **Objetivo declarado pelo dono (em 2026-12-29):** qualidade em tudo — gancho, retenção,
  roteiro, conteúdo, produção — para viralizar e prender atenção. Sem fabricar dados, sem
  imitar marcas ou órgãos oficiais, sem conteúdo enganoso.

## 2. Estrutura do repositório

Caminho de trabalho: `/home/user/rota-do-empreendedor` (`/home/user/estudio` é um symlink para ele).

| Pasta | Conteúdo |
|---|---|
| `motor/` | scripts de produção (Python e Node) — ver seção 5 |
| `cerebro/` | regras visuais e roteiro (`longo.js`, `conferir.sh`, `biblioteca_visual/`) |
| `episodios/epNN/` | um diretório por episódio: `roteiro.md`, `plano.json`, `cenas.js`, `publicacao.json`, `cortes.json`, `thumb.png`, `thumb_mini.jpg`; vídeos em `epNN.mp4`, `partes/`, `build/` |
| `canal/` | identidade do canal |
| `docs/` | calendário (`postagens_semana_28-12.md`), processo (`processo_producao_passo_a_passo.md`) e este handoff |
| `musica/`, `sfx/` | trilhas e efeitos (escolha por emoção de cada cena) |
| `modelos/` | modelos locais (Piper voz `cadu`, Kokoro, whisper `ggml-base.bin`) — **gitignored** |
| `.venv/` | ambiente Python — **gitignored**; criado por `motor/preparar_ambiente.sh` |

Arquivos de apoio fora do repo: `/home/user/motores/` contém `pipeline_ep.sh` (pipeline
ponta a ponta de um episódio) e os logs `ep05.log`, `ep06.log`, `ep06_v2.log`, `ep07.log`.

## 3. Regras de economia de tokens (CLAUDE.md do projeto — obrigatório)

- Não abrir vídeo inteiro: só contact sheet de 8–12 quadros (`ffmpeg ... tile=4x2`, 640x360).
- Não ler log inteiro de render: `ffmpeg -loglevel error` ou `rtk err`.
- Rascunhos e variações: modelo local (Ollama); o Claude faz a versão final e a revisão.
- Skills de roteiro só na revisão final do roteiro.
- Tudo vai para arquivo; na conversa, só resumo curto.
- Correção pontual com Edit; **não reescrever arquivo inteiro** (vale para roteiros).
- Ideia nova de vídeo: usar a skill `estilo-rota` (`.claude/skills/estilo-rota/SKILL.md`); antes de
  montar, olhar `cerebro/biblioteca_visual/*.jpg`; antes de entregar, rodar
  `bash cerebro/conferir.sh <slug>`.
- Não usar ganchos/plugins que reescrevem comandos (RTK hook, Context Mode etc.): bloqueados
  nesta sessão.

## 4. Regras de conteúdo e qualidade (decisões do dono)

### 4.1 Calendário de postagem (combinado)
- **YouTube:** segunda, quarta e sexta às **18:00** (America/Sao_Paulo). Um episódio por dia.
- **TikTok e Facebook:** partes do episódio do dia, às **12:00 e 18:00**.
- Episódios de seg/qua: **4 partes**. Sexta: **6 partes**.
- Teto por parte: **180 s** (regra combinada). Parte acima de 90 s vai ao **Facebook como post
  comum**, não como Reel. Parte até 90 s pode ir como Reel.
- Limite da conta Buffer: **10 posts agendados** ao mesmo tempo (plano atual; créditos 0).

### 4.2 Roteiro (checagens obrigatórias)
- Arquivo: `episodios/epNN/roteiro.md`, com cabeçalho (publicação, premissa, gancho, pergunta,
  dia por cena, placar da dívida, caixa por cena) e 12–13 cenas; cada cena tem visual, texto
  na tela, valor emocional, emoção, transição, edição e bloco **Narração**.
- Checagens: `.venv/bin/python motor/nota_roteiro.py episodios/epNN/roteiro.md` (precisa ≥ 85;
  na prática 90+) e `.venv/bin/python motor/qa_roteiro.py episodios/epNN/roteiro.md`
  (narração 1.200–2.000 palavras; alvo do dono 1.700–1.800; ≤ 3 pausas dramáticas; pergunta
  ou virada a cada ≤ 90 s; frases ≤ 15 palavras, com alertas acima de 20).
- Marcações de pausa na narração: `[PAUSA CURTA]`, `[PAUSA LONGA]`, `[PAUSA DRAMÁTICA]`.
- Conceito de empreendedorismo sempre como "regra geral; não é consultoria".
- Toda descrição traz: "Personagens, empresas e valores são fictícios e ilustrativos." e
  "Novo episódio toda segunda, quarta e sexta."

### 4.3 Viralização (pesquisa feita em 2027-01-01; fontes de blog, não estudos verificados)
- **Primeiros 3 segundos decidem a retenção.** Abrir com contraste de número ou promessa
  concreta, não com apresentação ("Esse é o Carlos" foi trocado por isso no EP06).
  Fontes: [OpusClip](https://www.opus.pro/blog/ideal-youtube-shorts-length-format-retention),
  [Grow-it](https://www.grow-it.se/en/resources/short-form-video-retention-benchmarks).
- **Retenção pesa mais que curtidas** no algoritmo (guias de Shorts). Fonte:
  [Metricool](https://metricool.com/pt/como-viralizar-youtube-shorts/).
- **Gancho com recompensa no fim e pergunta aberta** que só se responde adiante. Fonte:
  [Shopify](https://www.shopify.com/br/blog/viralizar-no-youtube).
- **Cada parte termina numa pergunta que a próxima responde.**
- **Miniatura:** contraste alto, rosto com emoção clara, no máximo 3–4 palavras.
- **Títulos:** três opções com número ou contraste; a primeira é a principal.
- **Regra do dono:** não fabricar dados, não usar marcas de bancos/órgãos (Serasa, Itaú,
  Desenrola etc.) sem autorização, não copiar conteúdo falso viral. Pesquisa de golpes reais
  pode virar gancho, com fonte verificada.
- **Fatos verificados úteis (EP06):** o "vídeo viral" de quitação de dívida por R$ 40–70 é
  golpe (a Serasa disse que a logomarca foi usada sem autorização); sites falsos do Desenrola
  cobram "taxa de adesão" de ~R$ 92,80 (o programa é gratuito; descontos reais de 30% a 90%).
  Fontes: [Tribuna do Sertão](https://tribunadosertao.com.br/financas/2026/08/17/961577-novo-golpe-simula-negociacao-de-dividas-pelo-desenrola-brasil),
  [Serasa](https://www.serasa.com.br/imprensa/serasa-ensina-como-identificar-mitos-e-verdades-sobre-dividas/),
  [Mercado Pago](https://www.mercadopago.com.br/blog/golpe-falsa-renegociacao-dividas),
  [Itaú](https://blog.itau.com.br/efake-falsa-assessoria-juridica-reducao-dividas-itau).
- **Dado a confirmar antes de usar:** "60% de quem pagou antecipado para limpar o nome não teve
  o problema resolvido" (Monitor Mercantil, citando SPC Brasil). Não publicar sem a fonte original.

## 5. Pipeline de produção (ordem exata)

Ambiente: Linux, Node, Python 3 com `.venv`, ffmpeg, Piper, Chromium (Playwright pré-instalado).
Render completo leva **cerca de 70 minutos** por episódio de ~10 min. Rode em segundo plano
(`nohup ... &`) e consulte o log.

Script de ponta a ponta: `/home/user/motores/pipeline_ep.sh epNN N_PARTES`
(executa na ordem abaixo e imprime `PIPELINE_DONE epNN` no fim; log em `/home/user/motores/`).

1. **Roteiro** → `episodios/epNN/roteiro.md`; checar nota (≥ 85) e QA (seção 4.2).
2. **Narração:** `.venv/bin/python motor/narrar_ep.py epNN` (Piper "cadu"; ritmo 1.08;
   pausas 0,3/0,5/0,9 s). Gera áudio das falas.
3. **Planos:** `node cerebro/longo.js epNN` → `plano.json` (258 planos no EP06 v2) e `cenas.js`.
4. **Cues:** `node motor/render.js epNN --cues` (gera `build/cues.json`, `timeline.json`).
5. **Render:** `node motor/render.js epNN` → `build/video.mp4` (~2,2 GB; ~70 min).
6. **Mix:** `.venv/bin/python motor/mixar_ep.py epNN` → `build/mix.wav` (deve bater com a
   duração da narração, ex.: 585 s).
7. **Finalizar:** `bash motor/finalizar.sh epNN` → `episodios/epNN/epNN.mp4` (1080p, H.264 crf 18,
   loudnorm −14 LUFS; ~2,3 GB).
8. **Versão web (para Buffer/YouTube, ≤ 100 MB):**
   `ffmpeg -loglevel error -y -i episodios/epNN/epNN.mp4 -vf scale=1280:720 -c:v libx264 -preset veryfast -crf 30 -maxrate 1200k -bufsize 2400k -c:a aac -b:a 128k episodios/epNN/epNN_web.mp4`
9. **Cortes:** `.venv/bin/python motor/cortes.py epNN N 180` → `cortes.json` (cortes em fim de cena).
10. **Partes verticais:** `.venv/bin/python motor/vertical.py epNN i` para cada i
    (**atenção:** cada chamada regenera todas as partes; é lento). Resultado EP06 v2: 4 partes
    de ~145–147 s (1080x1920).
11. **QA de partes:** `motor/qa_partes.py` (**bug conhecido:** limite em 96 s; a regra combinada
    é 180 s — corrigir antes de usar como gate) e `motor/qa_video.py` (precisa de `whisper-cli`,
    **não instalado** neste ambiente).
12. **Miniatura:** exige entrada `epNN:` em `motor/thumb.js` (EP05 e EP06 já existem; EP07
    **não**). Depois: `node motor/thumb.js epNN` → `thumb.png`, `thumb_mini.jpg`.
13. **publicacao.json:** título, títulos alternativos, palavra-chave, `agendar_para` (ISO com
    `-03:00`), `privacidade_ate_publicar: "private"`, `categoria_youtube: "27"`, `idioma: "pt-BR"`,
    descrição (com aviso de ficção e frase de calendário), tags.

**Ordem de commit:** roteiro, publicacao.json, cenas.js, plano.json, cortes.json, thumb. **Nunca**
`.mp4`, `partes/` ou `build/` (são grandes; `build/` é gitignored).

## 6. Publicação: Buffer (fluxo testado)

- **Organização Buffer:** `69dbe35a215143c91dff6fb2`.
- **Canais:**
  - TikTok: `6b09b8078541f09ecbc456ff` (rota.do.empreended)
  - YouTube: `6b09b7348541f09ecbc42dcd` (Rota do empreendedor)
  - Facebook (página): `6b09b6c78541f09ecbc41fe6` (Rota do Empreendedor)
- **Upload de arquivo (até 100 MB por arquivo):**
  1. `mcp__Buffer__upload_asset` com `organizationId` e `file: {name, size}` — `size` precisa ser
     o tamanho exato em bytes (`stat -c %s arquivo`).
  2. Receber a URL de upload (`upload.url`). Enviar o arquivo com `curl -X PUT --data-binary @arquivo "<url>"`.
     **A URL expira rapidamente:** se der 401, peça um novo `upload_asset` e use a nova URL.
  3. Confirmar que o asset ficou `ready` (resposta do PUT) e usar o `id` no agendamento.
  - A rede precisou de `uploads.buffer.com` na allowlist do ambiente (já adicionada em
    2026-12-29 via `update_environment`).
- **Agendamento:** `mcp__Buffer__create_post` com `mode: "customScheduled"` e `dueAt` ISO com
  `-03:00`; `schedulingType: "automatic"`.
  - YouTube: `metadata.youtube` = `{type: "regularVideo", title, categoryId: "27", privacy: "public"|"private"}`
    (vídeo horizontal de mais de 3 min precisa de `regularVideo`).
  - TikTok: `metadata.tiktok` = `{title}` (opcional).
  - Facebook: `metadata.facebook` = `{type: "post"}` para partes acima de 90 s; `"reel"` só até 90 s.
  - Texto da publicação: título + descrição.
- **Ferramenta de leitura:** `mcp__Buffer__list_posts` com `status` filtrado.
- **Estado em 2027-01-01:** o único post agendado encontrado é um YouTube "Quatrocentos reais por
  um site inteiro" (id `6b323daedb0813d082c60fae`), marcado para 28/12/2026 18:00 SP, outra linha
  de produção (branch `serene-bohr`), **com o mesmo nome de série (EP06)**. Não mexer sem o dono.
- **Posts já enviados antes desta linha de trabalho:** 21/12 (marmita, YouTube e partes) e 25/12
  (YouTube "A carne subiu…") de outra linha de produção (personagens Tiago, Nina, Seu Zé, Dona Rosa).

**Limite:** 10 posts agendados ao mesmo tempo.

## 7. Estado de cada episódio (em 2027-01-01)

### EP05 — "A marmita que come a parcela" (terminado, não agendado)
- Roteiro nota 90; narração 1.271 palavras (QA com alerta de tamanho).
- Arquivos: `episodios/ep05/ep05.mp4` (1,7 GB, sem commit), `partes/ep05_parte1..4.mp4` (109–112 s, sem commit),
  `publicacao.json` (título "11 marmitas por dia pra pagar a parcela"), `thumb.png`.
- Branch: `producao-ep05`.
- **Decisão pendente do dono:** (a) cancelar a publicação do EP05 e seguir para outro tema, ou
  (b) publicar o EP05 como episódio extra. Não respondida.
- Observação: em 21/12 e 25/12, outra linha de produção já publicou episódios de marmita/carne
  com outros personagens; checar o catálogo antes de publicar para não duplicar tema.

### EP06 — "Quanto custa dizer não?" (v2 pronta localmente; não agendada)
- Gancho atual: "Ele ia economizar vinte mil reais. Pagar à vista, e ainda ganhar um desconto que
  ninguém dá. Parece o melhor negócio do ano. Mas tinha um preço escondido, numa página que quase
  ninguém lê."
- Tema: um homem oferece desconto de R$ 20 mil (dívida de R$ 48 mil → R$ 28 mil à vista) em troca
  de um contrato de consultoria de 12 meses, com taxa de 6% ao mês e taxa de adesão de R$ 500.
  Carlos compara três caminhos pelo custo total, recusa e devolve o contrato. Taxa de cancelamento
  também é cobrada (cena 8). Lição: custo total, não parcela.
- Roteiro: `episodios/ep06/roteiro.md`, **nota 95**, **1.653 palavras** (alvo 1.700–1.800; ainda
  abaixo), sem alertas de QA. Commit `de28804` (roteiro), `d83feea` (artefatos).
- Render v2: `ep06.mp4` 2,3 GB, 584 s; `ep06_web.mp4` 27 MB; partes 1–4 de ~146 s cada em
  `episodios/ep06/partes/`; miniatura regenerada. Áudio `build/mix.wav` de 585 s.
- Buffer: **as partes e o 720p enviados ao Buffer em 2026-12-29 são da versão antiga (v1).**
  Precisam ser reenviados com os arquivos v2 antes de agendar.
- `publicacao.json` (v1) ainda tem `agendar_para` 2026-12-30T18:00:00-03:00, que já passou.
  Atualizar antes de agendar.
- Branch: `producao-ep06`.

### EP07 — "Quanto o banco aceita perder pra receber agora?" (roteiro pronto; render travado)
- Premissa: com 30 dias para negociar com o banco, Carlos pergunta quanto o banco aceita perder
  para receber agora. Valor presente como conceito. Acordo final: dívida de R$ 48 mil → R$ 28 mil.
- Roteiro: `episodios/ep07/roteiro.md`, nota 90, narração ~1.203 palavras (abaixo do alvo
  1.700–1.800; **não passou pela revisão de viralização** que o EP06 recebeu).
- Estado: `plano.json` e `cenas.js` gerados. Pipeline parou em **render** (não há processo
  ativo; log `/home/user/motores/ep07.log`). Precisa reiniciar o render do zero.
- Falta: thumb (`THUMBS.ep07` em `motor/thumb.js`), `publicacao.json` (existe, com data
  2027-01-01 18:00), partes e Buffer.
- Pendente: expandir narração, aplicar o padrão de gancho/pergunta do EP06, checar o
  `estilo-rota` e a `biblioteca_visual`.
- Branch: `producao-ep06` (roteiro e publicação commitados).

### EP04 e anteriores
- Terminados em outras sessões (thumbs, partes e agenda de 08–14/12 já feitos). Ver histórico do
  git (`git log`) e `docs/postagens_semana_28-12.md` para detalhes.

## 8. Git e branches

- Branch de trabalho atual: **`producao-ep06`** (remoto `origin/producao-ep06`). Contém EP06 e EP07
  (roteiros, publicação, cenas, planos, miniaturas), mais `docs/processo_producao_passo_a_passo.md`.
- `producao-ep05`: EP05.
- `main`: **divergiu** do histórico de produção. A decisão de qual histórico é o autoritativo
  não foi tomada. Não fazer merge para `main` sem o dono decidir.
- Não fazer `git push --force`. Não publicar direto na `main`.
- Commits: mensagem em português; rodapé com `Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>`
  e `Claude-Session: https://claude.ai/code/session_01359AmqVPhmJzSg9iHqL792` (registrado nos
  lembretes da sessão).
- Stop hook: pede para commitar arquivos não rastreados. Resposta padrão: commitar só os arquivos
  pequenos de texto; vídeos ficam fora do git por decisão deliberada.

## 9. Ambiente e ferramentas

- Sandbox Linux na nuvem; arquivos de trabalho são efêmeros — o que importa precisa estar no git
  ou em serviço externo.
- Rede: allowlist do ambiente. Foram adicionados `uploads.buffer.com` (para subir arquivos ao Buffer).
  Outros hosts de produção (Google Drive, YouTube API) não estão liberados por padrão.
- Disco: renders somam vários GB; limpar `build/` de episódios antigos se faltar espaço.
- Ferramentas úteis: `tl-symbols` (assinaturas de código), `rtk` (listagens e logs resumidos), `ccusage`.
- **Whisper:** `whisper-cli` não instalado; `qa_video.py` falha por isso.
- **Google AI Pro:** não é ambiente de produção. É assinatura de assistente, sem máquina para
  render. Precisa de VM (Google Cloud ou outra) para rodar este pipeline.

## 10. O que uma IA de texto consegue fazer sozinha

- Sim: tema, ficha, roteiro, títulos, descrições, calendário, checagem de QA por leitura.
- Não sem o computador: narração (Piper), render (Node + Chromium + ffmpeg, ~70 min), mix, cortes
  verticais, miniatura, upload de arquivo ao Buffer.
- Detalhes em `docs/processo_producao_passo_a_passo.md`.

## 11. Decisões pendentes (perguntar ao dono antes de agir)

1. **EP06 real:** existe um post agendado de outra linha de produção com o mesmo nome de série
   ("Quatrocentos reais por um site inteiro", 28/12). Qual EP06 vai ao ar?
2. **EP05:** cancelar (a) ou publicar como extra (b)?
3. **Agendamento:** confirmar novas datas (hoje é 01/01/2027) e se o dono aprova subir as partes
   v2 e agendar o EP06 e as partes (com o limite de 10 posts).
4. **Histórico do git:** qual é autoritativo (`origin/main` ou o histórico local de produção)?
5. **Pesquisa de reclamações** (Reclame Aqui, Procon, matérias) sobre taxa escondida em contratos
   de consultoria de dívidas: fazer ou não?
6. **Dado de 60%** (Monitor Mercantil/SPC): confirmar a fonte original antes de usar.

## 12. Bugs e dívidas técnicas conhecidas

- `motor/qa_partes.py`: limite de 96 s; deve ser 180 s.
- `motor/vertical.py`: regenera todas as partes a cada chamada; deveria aceitar um índice só.
- `motor/thumb.js`: precisa de entrada por episódio (EP07 ainda não tem).
- `qa_video.py`: falta `whisper-cli`.
- Roteiros do EP06 e EP07: narração abaixo do alvo de 1.700–1.800 palavras.
- `vertical.py` e `thumb.js` dependem de o caminho `/home/user/estudio` (symlink): manter o symlink.
- Arquivo `episodios/ep06/roteiro.md` teve mudança no disco fora desta linha de trabalho em
  2027-01-01; o commit `d83feea` é a versão de referência.

## 13. Checklist para quem continuar

1. Ler este arquivo e `docs/processo_producao_passo_a_passo.md`.
2. Confirmar a data real e os arquivos (`git status`, `git log --oneline -8`).
3. Perguntar ao dono as decisões da seção 11 antes de publicar ou agendar.
4. Para um episódio novo: roteiro (gancho de número nos primeiros 3 s, pergunta no fim de cada
   parte, 1.700–1.800 palavras, nota ≥ 85) → checagens → pipeline (seção 5) → QA de partes
   (corrigir o limite de 96 s antes) → miniatura → `publicacao.json` → upload (seção 6) → agendar
   com o dono.
5. Commitar só texto e arquivos pequenos; nunca vídeo.
6. Não publicar nada sem confirmação explícita do dono.
