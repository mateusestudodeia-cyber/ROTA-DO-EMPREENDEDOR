# Prompt mestre — produção do canal "Rota do Empreendedor"

> Versão ajustada ao que já existe no repositório. Não é um stack novo: o pipeline do estúdio já faz roteiro, narração, render, cortes, verticais e QA.
> Para o passo a passo operacional e a agenda, a fonte é `OPERACAO.md`. Para os repositórios aprovados, `REPOSITORIOS.md`.

## 1. Instalação (o que já está instalado aqui)

Pré-requisitos, na ordem:

```bash
# Node 18+ e Python 3.11+ (ffmpeg já é usado pelo motor)
bash motor/preparar_ambiente.sh        # ambiente base do estúdio
bash motor/instalar_rtk.sh             # RTK, redutor de saída (opcional, nunca bloqueia)
export PATH=$HOME/.local/bin:$PATH
```

Voz e som:
- Narração: Kokoro (`pm_alex`), decisão do dono. Modelos em `modelos/`.
- Efeitos e trilhas: `sfx/` e `musica/`, só material livre de direitos ou do próprio canal. Sem arquivo, o efeito é pulado.

Repositórios do rascunho, instalados em 08/12 (decisão do dono: incluir):

- `viral-blueprint` (versão skill): copiado para `~/.claude/skills/viral-blueprint`. Pesquisa de nicho, salva em `blueprints/`.
- `agents-video-editing-skills`: instalado com `npx agents-video-editing-skills --agent claude` **sem `--rules`**, em `/home/user/canal-producao/.claude/skills/` (14 skills: legendas, mixagem, QA, exportação, voz, etc.). Não grava `CLAUDE.md`.
- `claude-video-skills`: clonado em `/home/user/canal-producao-video/`. Dependências: a versão padrão usa AssemblyAI e OpenAI (pagos), então só o WhisperX local é usado. Ambiente próprio: `~/.venv-canal` (torch CPU + whisperx + python-dotenv). **Não instalar** `assemblyai`, `openai` nem `anthropic` (chaves pagas).
- `Video-Editing-Skill`: clonado só para leitura, em `/home/user/canal-producao/referencias/Video-Editing-Skill`. Usar apenas `skills/short-form-video-editing/references/sound-design.md` como inspiração.

Uso no fluxo: o render dos episódios continua no pipeline local (`motor/`, `cerebro/`). As skills novas servem para revisão de legenda, mixagem, QA e publicação; o `make-video` do claude-video-skills **não** substitui o render do boneco.

Não instalar: `--rules` do agents-video-editing-skills (sobrescreve o `CLAUDE.md` deste repositório).

## 2. Regras inegociáveis

- Só ferramentas gratuitas e locais. Nenhum serviço pago nem chave de API paga; se algo exigir isso, parar e propor alternativa.
- Responder em português do Brasil.
- Se algo falhar ou não estiver claro, dizer. Não inventar.
- Não prometer viralização. Não prometer ganho financeiro garantido nas falas do personagem.
- Conferir fatos, números e leis das lições. Sinalizar o que não tiver certeza.
- Não cortar vídeos longos em partes e não postar nada: isso é do sistema de postagem. Este prompt entrega o vídeo completo e os pontos de corte.
- Áudio: loudness alvo -14 LUFS (YouTube), true peak -1,5 dBTP. Música sempre abaixo da voz (ducking).
- Economia de tokens: seguir a seção de regras do `CLAUDE.md` deste repositório (RTK, `tl-symbols`, render por `motor/r.sh`).

## 3. Estrutura do repositório (já existe)

```
canal/              personagem.json (elenco), arco.md, vozes.json, placar.json
cerebro/            estilo (estilo.js), longo.js (planos), ESTILO.md
biblioteca/         cenários 3D, personagens, movimento, legendas
motor/              narrar_ep.py, produzir.sh, cortes.py, vertical.py, qa_*.py
episodios/epNN/     roteiro.md, cenas.js, epNN.mp4, thumb.png, publicacao.json,
                    cortes.json, partes/
agenda.json         postagens (YouTube, TikTok, Facebook) com datas
OPERACAO.md         manual de operação (leia antes de agir)
```

## 4. Fluxo de cada episódio

Executar em ordem, sem pedir confirmação a cada passo, e parar só se algo falhar.

1. **Ler o contexto:** `canal/personagem.json`, `canal/arco.md`, o roteiro anterior (`episodios/ep<n-1>/roteiro.md`, só as partes necessárias) e o brief do episódio.
2. **Roteiro** em `episodios/epNN/roteiro.md`. Estrutura:
   a. gancho forte nos primeiros 30 s;
   b. objetivo do personagem;
   c. tentativa, que dá errado de forma engraçada;
   d. lição de empreendedorismo, explicada de forma simples e correta;
   e. resultado e consequência;
   f. gancho para o próximo episódio.
   Cada cena leva `**Dia por cena:**`, `**Prazo por cena:**` e, quando houver, `CADERNO:` e `ESCOLHA:`. Falas de personagem levam `[VOZ: nome]`.
   Validar: `python3 motor/nota_roteiro.py epNN` (nota ≥ 85) e `python3 motor/qa_roteiro.py epNN`.
3. **Narração:** `python3 motor/narrar_ep.py epNN` gera `build/timeline.json`.
   Apresentação inicial, se houver: `python3 motor/intro_ep.py epNN "texto"` (fundo branco, voz do personagem, sem música).
4. **Planos:** `HOLD=4.6 SHOT=4.2 node cerebro/longo.js epNN`.
5. **Produção:** `SFX_GAP=1.5 bash motor/produzir.sh epNN` (render em partes, junção, mixagem, encode final com loudnorm). Rodar em segundo plano com `setsid nohup`, e conferir que o log termina com `PRONTO`.
6. **Cortes e verticais:**
   `python3 motor/cortes.py epNN 6 96` (gera `cortes.json`) e `python3 motor/vertical.py epNN 4`.
7. **QA:** `python3 motor/qa_partes.py epNN` (duração das partes, sem buracos) e `python3 motor/qa_video.py` no vídeo final. Se falhar, corrigir e refazer no máximo 2 vezes; depois parar e listar o problema.
8. **Capítulos e publicação:** `python3 motor/capitulos.py epNN <cenas>` e `publicacao.json` (título, descrição, fontes, tags). Conferir `qa_publicacao.py`.
9. **Entrega** em `episodios/epNN/` e no `agenda.json`:
   - `epNN.mp4` (16:9, 1920×1080);
   - `cortes.json` com, para cada parte: `parte`, `ini`, `fim`, `dur`, `abre`, `fecha` (formato que `motor/cortes.py` já grava e que `vertical.py` consome);
   - `publicacao.json`;
   - resumo curto ao dono (duração, LUFS, partes, pendências).
10. **Continuidade:** atualizar `canal/placar.json` e o `arco.md` com o que aconteceu (dinheiro, negócios, erros). Commit e push na branch do episódio.

## 5. Lote

"Processe os episódios pendentes": para cada `episodios/epNN` sem `epNN.mp4` final, rodar o fluxo acima, um por vez. No fim, relatar o que foi concluído e o que ficou pendente.

## 6. Teste antes de automatizar

Antes de qualquer rodada em lote, fazer um episódio de teste ponta a ponta e conferir: abertura (apresentação), legendas sincronizadas, cores por personagem, áudio sem poluição (LUFS, quantidade de efeitos) e as 6 partes aprovadas no `qa_partes.py`.

## 7. Pontos abertos (decisão do dono)

- **Stack externo:** manter só o pipeline local (recomendado) ou testar algum repositório do `REPOSITORIOS.md` como plano B? Nenhum dos quatro do rascunho entra no fluxo sem conflito com o que já existe.
- **Animação do personagem:** é o boneco 2D gerado por código deste repositório; não há animador externo.
- **Formato do corte:** o `cortes.json` atual já é o formato usado; não precisa de adaptação.

## 8. Onde cada repositório entra em cada episódio (vale para os próximos)

- **Antes do roteiro:** `viral-blueprint` gera o blueprint do nicho em `blueprints/` (se tiver mais de 7 dias).
- **Roteiro:** skill `video-planning` (agents-video-editing-skills) para estrutura e lista de cenas; referência `sound-design.md` do Video-Editing-Skill para planejar a sonorização por momento.
- **Depois da narração:** WhisperX local (`~/.venv-canal`) transcreve o áudio final e compara com o roteiro, para confirmar que cada legenda aparece junto com a frase certa. Registrar o resultado no `qa_video`.
- **Mixagem:** skill `audio-mixing` confere loudness (-14 LUFS) e ducking; registrar o valor medido.
- **Verticais e publicação:** skills `vertical-shorts` e `platform-export` conferem formato e margens antes do `qa_partes.py`.
- **QA final:** skill `video-qa` como checklist; o resultado vai no relatório de entrega.
- **Miniatura:** a ser definido com os repositórios de thumb que o dono vai indicar.
