---
name: agendamento-diario-local
description: Agendar a produção e postagem de 2 vídeos por dia (12:00 e 18:00, America/Sao_Paulo), cada um gerado, validado e postado logo em seguida. Use ao configurar, revisar, pausar ou desativar essas rotinas; ao escolher a próxima premissa do banco de roteiros aprovados; ou ao perguntarem se a publicação já roda sozinha.
---

# Agendamento: 2 vídeos por dia (12:00 e 18:00)

## 0. Pedido do dono
- **Dois vídeos por dia**, às **12:00** e às **18:00** (America/Sao_Paulo).
- Cada um é **gerado, validado e postado logo depois** (sem espera por aprovação).
- Cada vídeo tem **no mínimo 80 s** (1 min 20 s).
- Postagem via Composio (skill `publicacao-redes-seguras`): Facebook (Página) e TikTok (só com app auditado).

## 1. Verdades antes de ligar
- **Uma sessão do Claude Code na nuvem é efêmera.** Não é servidor permanente. Para rodar às 12:00 e às 18:00, precisa de um agendamento que inicie a execução e guarde os arquivos e o log. Sem isso, nada roda.
- O projeto já tem uma rotina diária das **07:41** (`OPERACAO.md`, seção 0). Liste as rotinas existentes (`list_triggers`) antes de criar novas, e confirme com o dono se a rotina das 07:41 continua.
- **Limite da assinatura Claude Pro:** cada execução consome o plano. Duas por dia é uso recorrente. Confirme na documentação vigente que chamadas automáticas são permitidas no plano; se não estiver claro, não ligue o agendamento. Minimize o uso do Claude em cada execução: geração de rascunho via Ollama local, Claude só na revisão final (regra do `CLAUDE.md`).
- **TikTok sem auditoria só posta `SELF_ONLY`**, o que não gera monetização. Sem o app auditado, o vídeo do TikTok fica como pacote local e a postagem pública não acontece.

## 2. Job de cada horário (12:00 e 18:00)
1. Escolher a próxima premissa não usada do banco de roteiros aprovados.
2. Gerar o roteiro e o storyboard de **80 s ou mais** (`roteiro-original-retencao`), com modelo local quando possível.
3. Renderizar e montar com FFmpeg (`producao-video-custo-zero`), com narração e legendas.
4. `validar.sh` com duração mínima de 80 s. Se reprovar, **não posta**: registra em `qa.txt` e avisa.
5. Publicar no Facebook (Página) pelo Composio, logo após a validação.
6. Publicar no TikTok pelo Composio **apenas** se o app estiver auditado e o destino ativo. Caso contrário, registrar o bloqueio.
7. Gravar status, ids e erros em `producao_diaria/publicacoes.log`, sem segredos. Em erro, parar esse destino e notificar.

## 3. Banco de roteiros aprovados
Não chamar a API para inventar história a cada execução:
- Ter um banco de roteiros de 80 s ou mais, aprovados pelo dono, em `producao_diaria/banco/`.
- Manter `producao_diaria/estado.json` com as premissas já usadas e a data.
- Cada execução escolhe a próxima não usada. Se o banco acabar, parar e avisar. Não gerar roteiros novos automaticamente.
- Não repetir história nem fórmula do vídeo anterior.

## 4. Configuração
- `DRY_RUN=true` vale até o dono aprovar um teste completo. Com `DRY_RUN=false`, a postagem é real.
- Horários fixos: `12:00` e `18:00` America/Sao_Paulo.
- Variáveis locais, sem valores em arquivos versionados. Só nomes em `.env.example`.
- Nunca usar `claude auth` para trocar a assinatura por conta de API paga. Nunca aceitar créditos, uso extra ou recarga automática.

## 5. Pausar, desativar e limpar
1. Desativar as duas rotinas (pausar primeiro, depois remover).
2. Apagar tokens locais e credenciais temporárias, se existirem.
3. Apagar temporários em `producao_diaria/**/tmp*`.
4. Confirmar que `ANTHROPIC_API_KEY` não está definida (sem imprimir valor).

## 6. Relatório por execução
- Vídeo produzido: pasta, duração, resultado da validação.
- Postado: destino, horário, id. Ou o motivo de não ter postado.
- Erros e o que o dono precisa fazer.
- Gasto novo: zero. Se houver cobrança ou pedido de cartão, parar e informar.
