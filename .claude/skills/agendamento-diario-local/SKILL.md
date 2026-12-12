---
name: agendamento-diario-local
description: Montar a rotina diária de produção de um vídeo vertical com agendador local (cron do SO), começando em DRY_RUN, sem presumir que a sessão Claude é um servidor e sem consumir a assinatura Claude Pro em loop. Use ao configurar, revisar ou desativar uma rotina diária; ao escolher a próxima premissa do banco de roteiros aprovados; ou ao perguntarem se a publicação diária já funciona sozinha.
---

# Agendamento diário local

## 0. Verdades antes de configurar
- **Uma sessão do Claude Code na nuvem é efêmera.** Não é servidor permanente. Uma aba aberta também não é.
- O agendamento só faz sentido numa **máquina do dono**, ligada e com recursos suficientes no horário de execução. Se não houver máquina assim, entregue os comandos para execução manual e diga claramente: **publicação diária sem infraestrutura contínua não está pronta.**
- O projeto já tem uma rotina diária das **07:41** (`OPERACAO.md`, seção 0). **Não crie outra** sem verificar: liste as rotinas existentes (`list_triggers`) e confirme com o dono.
- Confirme na documentação vigente se chamadas automáticas do Claude Code são permitidas no plano Pro antes de agendar qualquer coisa. Se não estiver claramente permitido ou disponível no ambiente, **não agende** e crie o banco de roteiros para uso manual.

## 1. Configuração
- `DRY_RUN=true` por padrão. Até o dono testar a geração, nada é publicado.
- Horário configurável, guardado num arquivo de configuração **sem segredos**.
- Use variáveis de ambiente locais. Nomes apenas em `.env.example`, sem valores.
- Nunca use `claude auth` para trocar a assinatura por conta de API paga. Não aceite opções de créditos, uso extra ou recarga automática.

## 2. O job diário (7 passos)
1. Selecionar uma premissa ainda não usada do banco de roteiros aprovados (ver seção 3).
2. Criar roteiro e storyboard com o método aprovado (`roteiro-original-retencao`), **sem chamar API paga**.
3. Renderizar e montar o vídeo localmente com FFmpeg (`producao-video-custo-zero`).
4. Validação técnica com `validar.sh` e criação de prévia.
5. Publicar ou agendar na Página do Facebook via Composio **somente** quando o dono tiver habilitado esse destino e todos os acessos oficiais estiverem ativos (`publicacao-redes-seguras`).
6. Para o TikTok, preparar o pacote para **revisão manual**. Só chamar ações de publicação se o app e o fluxo tiverem sido aprovados e o dono confirmar aquele vídeo.
7. Gravar status e logs locais, sem segredos. Em erro, pare e notifique. Não repita a publicação sem verificar o status.

## 3. Banco de roteiros aprovados
Não chame a API a cada dia para inventar uma história. Em vez disso:
- Crie de uma vez um banco de roteiros **aprovados pelo dono**, em `producao_diaria/banco/`.
- Mantenha `producao_diaria/estado.json` com as premissas **já usadas** e a data de cada uso.
- O agendador local escolhe a próxima premissa não usada. Quando o banco acabar, pare e avise: não gere novos roteiros automaticamente.
- Não repita história nem fórmula do vídeo anterior.

## 4. Exemplo de agendamento (cron, só depois de testar em DRY_RUN)
```cron
# MODELO, NÃO ATIVO. Só ative depois de o dono aprovar o job e testar em DRY_RUN.
# CRON_TZ=America/Sao_Paulo
# 50 7 * * * cd /caminho/do/projeto && DRY_RUN=true bash <script-do-job-aprovado>.sh >> producao_diaria/cron.log 2>&1
```
O job real ainda não existe. Ele precisa ser escrito e aprovado pelo dono antes de qualquer linha ser ativada. Não agende nada que use Claude se o plano não permitir.

## 5. Desativar e limpar (entregue ao dono junto com a rotina)
1. Remova a linha do cron: `crontab -e`.
2. Apague tokens locais e variáveis de ambiente com credenciais, se existirem.
3. Apague temporários: `producao_diaria/**/tmp*`.
4. Confirme que `ANTHROPIC_API_KEY` não está definida, sem imprimir o valor.

## 6. Relatório no fim de cada execução
- O que foi produzido (pasta, duração, validação).
- Publicado, agendado ou pendente, com o motivo.
- Erros e o que o dono precisa fazer.
- Gasto novo: **zero**. Se houve qualquer cobrança, informe e pare.
