# Como funciona o canal "Curiosidades" (documento para o Gemini avaliar se consegue fazer o mesmo)

Objetivo do dono: viralizar e ganhar dinheiro com redes sociais. Produção e postagem 100% automáticas, sem ninguém apertar nada.

## 1. Resultado final
- 4 vídeos por dia, todos os dias, em horários fixos (fuso America/Sao_Paulo): **09:00, 12:00, 15:00 e 18:00**.
- Cada vídeo: vertical 9:16 (1080x1920), **80 a 89 segundos** (o Reel do Facebook não aceita acima de 89 s), com voz narrada, legenda, imagens de arquivo, música e cartões de texto.
- Publicado ao mesmo tempo no **Facebook** (Reel, página) e no **TikTok** (conta pública). Título + hashtags (#curiosidades #ciencia #viral).
- Formato do conteúdo: curiosidade que contraria o senso comum (espaço, mapas, oceano, corpo humano), com dado verificável e fonte. Já foram 30+ episódios.
- Publicação "na hora" (publishNow), sem agendar com antecedência. Cada horário cria a ideia, gera o vídeo e posta.

## 2. Peças e como estão ligadas

| Peça | Função | Onde roda |
|---|---|---|
| Rotina agendada (Claude Code Routines) | Dispara 8 vezes/dia e executa todo o processo como um agente | Nuvem (container Linux novo a cada disparo) |
| Repositório GitHub | Guarda código, roteiros, backlog, diário e a "memória" entre disparos | GitHub (branch única) |
| Conector Zernio | Envia o vídeo e publica no Facebook e no TikTok; lê métricas | API via MCP |
| Conector Composio (Tavily) | Busca na web para checar fatos (~US$ 0,008 por busca, máx. 4 por episódio) | API via MCP |
| Piper TTS, voz "Cadu" (pt_BR-cadu-medium) | Narração em português | Local no container (modelo de ~63 MB) |
| Remotion (Node/React) + ffmpeg | Monta o vídeo (cartões, legenda, b-roll, mixagem) | Container |
| Python (venv) | Narração, tempos, b-roll, música, QA | Container |
| Acervos livres: NASA, Wikimedia Commons, Met Museum | Imagens e vídeos de b-roll com crédito | Internet |

**Importante:** cada disparo começa num ambiente sem histórico. Toda a memória está em arquivos do repositório (backlog.md, diario.md, PLAYBOOK.md). O ambiente tem um script de preparação que instala programas e baixa o modelo de voz.

## 3. Agendamento (como garantimos que todo horário tenha post)
- A rotina dispara 8 vezes por dia, no minuto 20: 07h, 10h, 13h e 16h (disparos PRINCIPAIS, com cerca de 100 min de folga para produzir) e 09h, 12h, 15h e 18h (disparos de RECUPERAÇÃO).
- O horário de publicação (slot) é calculado pela hora local: 07:00–09:59 → 09:00; 10:00–12:59 → 12:00; 13:00–15:59 → 15:00; a partir de 16:00 → 18:00.
- O disparo principal produz o vídeo e espera o horário do slot (com `sleep`, nunca com agendamento que encerre a sessão) para publicar.
- O disparo de recuperação só confere: se o slot já tem post, encerra. Se não tem, produz o mais rápido possível e publica atrasado.
- Idempotência: chave do post `curiosidades-AAAA-MM-DD-HHMM` (só do slot), para nunca duplicar.
- Aprendizado: já houve falha (agendar a espera com ferramenta que encerra a sessão = post perdido). Por isso a regra de nunca usar agendamento interno e de nunca encerrar sem post confirmado.

## 4. Passo a passo de cada episódio (o que o agente faz)

### Passo 0: preparação (auto-cura)
1. Confere no Zernio se o slot já tem post (se tem, para).
2. Clona/atualiza o repositório; instala dependências do Remotion (`npm install`) se faltar.
3. Garante o modelo de voz Cadu (baixa do Hugging Face e confere o tamanho em bytes, até 3 tentativas).
4. Garante a ferramenta de b-roll (`stock.py` de um repositório público) e o `uv`.
5. Gera as trilhas de música que faltarem (`musica/biblioteca.py`, ~6 s; as trilhas são sintetizadas por código).
6. Se faltar algo que não consegue consertar, para e relata.

### Passo 1: ideia
- Lê `backlog.md` (temas), `diario.md` (o que já foi feito, música e ganchos usados) e `PLAYBOOK.md` (regras de qualidade).
- Escolhe 1 tema ainda não feito, que passe em 4 critérios: interesse, evidência, explicabilidade e visualidade (tem imagem de acervo livre).
- Antes de escrever, olha as métricas de retenção dos últimos vídeos no Zernio e repete o gancho que segurou mais gente, mudando uma variável por episódio.
- Se o backlog acabar, cria 6 temas novos sozinho.
- Marca "em produção" no backlog e dá commit e push imediatamente (evita que dois disparos façam o mesmo tema).
- Monta um "ledger" de fatos (frase, fonte, data, limite) e verifica os 3 fatos principais com busca na web (Tavily). Fato sem fonte sai ou vira "segundo [fonte]".

### Passo 2: roteiro
- Define em 3 linhas: PROMESSA, PERGUNTA MOTRIZ e PAYOFF (a resposta). Depois o esqueleto de 6 movimentos e só então a fala.
- 260 a 275 palavras (dá 80 a 88 s). Escrito para ser ouvido uma vez: sujeito claro, números por extenso, sem sigla.
- Gancho em 3 versões; escolhe a melhor. Imagem, fala, texto e som apontam para a mesma ideia. Primeiros 3 segundos sem introdução. Proibido "você não vai acreditar" e "assista até o final".
- O fecho responde a pergunta do início e termina com um pedido curto e específico (nunca "curte e segue").
- O roteiro é um arquivo Python (`escrever_roteiros.py`) que gera um `roteiro.json` com "beats" (blocos): texto falado, cartão de tela (máx. 12 letras), emoji, b-roll opcional e música.
- B-roll: em pelo menos 3 beats, com fonte (NASA, Commons ou Met), busca em inglês, tipo (foto/vídeo) e crédito. Antes, lista candidatos e escolhe um cujo título combina com o beat.
- Música escolhida por função (suspense/mistério para enigma, tensa para virada, leve/calma para curiosidade amena) e nunca repetindo as duas últimas.

### Passo 3: render do vídeo
- `narrar.py`: gera a narração com a voz Cadu (Piper), mede os tempos de cada beat (transcrição com Whisper para sincronizar legendas).
- `broll.py`: baixa as imagens/vídeos escolhidos, gera folha de contato e arquivo de créditos.
- `produzir.py`: monta tudo com Remotion e ffmpeg (cartões 2D/3D, legenda, b-roll, emoji, mixagem de voz e música com loudness perto de -14 LUFS) e gera o mp4 final.
- O render leva vários minutos; o agente espera com `sleep` e confere o log.
- Planos B: refazer a voz; remover b-roll e música especial; trocar de tema. Nada pode impedir o post.

### Passo 4: QA (controle de qualidade)
- Medições: duração 80–89 s, resolução 1080x1920, loudness perto de -14 LUFS sem clipping.
- Contact sheet de 12 quadros: o agente olha as imagens (primeiro quadro útil, texto cortado, imagem pixelada, legenda em inglês no b-roll, rosto ou marca, quadro corrompido). Também testa se o tema é reconhecível sem som.
- Nota de 0 a 5 em: precisão, contexto, gancho, progressão, payoff, voz, cobertura visual, som, texto, confiança. Abaixo de 4 em precisão, contexto, inteligibilidade ou payoff = reprovado e refaz (uma vez).
- Falhas críticas que bloqueiam o episódio: fato sem fonte, citação sem ressalva, imagem de arquivo apresentada como registro do evento, conteúdo perigoso (ex.: pedir para olhar o Sol).

### Passo 5: publicação (Zernio)
1. Confere se o TikTok está conectado (senão, posta só no Facebook).
2. Cria o upload, envia o mp4 por HTTP PUT, confirma o upload e usa a URL.
3. Espera o horário do slot (disparo principal).
4. Cria o post com publishNow, título + hashtags, vídeo, nas duas contas, com a chave de idempotência do slot. Facebook: Reel com título. TikTok: público, comentários/duetos/stitch liberados, marcado como feito com IA.
5. Espera cerca de 90 s e confere o status (publicado nas duas contas). Se uma falhar, tenta de novo uma vez. A publicação termina uns 2–5 minutos depois.

### Passo 6: registro
- Atualiza `backlog.md` (tema "feito") e `diario.md` (episódio, horário real, contas, id do post, voz, música, gancho, duração, loudness, notas do QA, b-roll, fontes, custo de busca).
- Commit e push na branch do projeto.

### Passo 7: resumo ao dono (até 8 linhas)
Episódio, pergunta central, gancho, voz e música, horário real, contas, menor nota do QA, se teve b-roll, o que foi consertado, custo de busca.

## 5. Regras de qualidade e economia (resumo)
- Fatos sempre com fonte; nunca inventar fato, fonte ou licença.
- Não usar política partidária nem religião; evitar conteúdo perigoso.
- Economia de tokens: ler só o necessário, logs curtos, no máximo 12 quadros por vídeo, correções pontuais.
- Voz fixa: Cadu. Formato fixo: 80 a 89 s.

## 6. Dados de desempenho (21/12, início da operação)
- Cada vídeo teve de 95 a 270 visualizações; 3 seguidores no Facebook e 5 no TikTok.
- Cerca de metade dos espectadores sai em 2 s; 5 a 19% chegam a 10 s; cerca de 3% chegam a 50 s. O gargalo é o início do vídeo.
- Por isso a rotina agora consulta a curva de retenção antes de cada roteiro.

## 7. O que o Gemini precisaria fazer (checklist para a conta)
1. Executar sozinho em horário fixo, 4 vezes por dia, mesmo sem ninguém conectado, com pontualidade de minutos (não de uma hora).
2. Ter memória entre execuções (backlog, diário, regras), por exemplo via arquivos ou documentos.
3. Pesquisar e verificar fatos na web com fontes.
4. Escrever roteiro seguindo as regras acima.
5. Gerar narração em português com voz consistente.
6. Produzir o vídeo de 80–89 s em 9:16 com legenda, imagens de arquivo com crédito e música (ou gerar o vídeo com outro recurso, aceitando mudar o estilo).
7. Olhar o vídeo ou os quadros e avaliar a qualidade antes de publicar.
8. Publicar no Facebook (Reel) e no TikTok automaticamente, e ler as métricas depois.
9. Se algo falhar, tentar plano B e só terminar com post confirmado.

## 8. Perguntas para medir a viabilidade
- O Gemini roda esses passos sem que o dono precise abrir o app? O agendamento do Pro tem limite de 10 ações ativas e pode atrasar até uma hora.
- Ele consegue executar código (Python, Node, ffmpeg) ou gerar o vídeo por conta própria? Qual a duração máxima de cada clipe do Veo, quantos vídeos por dia o plano permite e quanto custa a mais?
- Ele consegue enviar um arquivo de vídeo e publicar no Facebook e no TikTok? Por qual ferramenta ou conector?
- Ele guarda arquivos entre uma execução e outra?
- Existe voz em português estável e consistente entre episódios?
- Qual o custo total por mês (plano + qualquer API ou serviço extra) comparado ao custo atual?
