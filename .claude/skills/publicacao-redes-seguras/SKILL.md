---
name: publicacao-redes-seguras
description: Publicar os vídeos do canal no Facebook (Página) e no TikTok pelo Composio, logo após a geração e validação, dentro das regras oficiais das plataformas. Use ao postar, agendar ou checar a conexão Composio de Facebook ou TikTok, ou quando um vídeo estiver pronto para sair.
---

# Publicação com Composio (Facebook e TikTok)

## 0. Decisões do dono (vigentes)
- **Composio é o caminho de postagem** para TikTok e Facebook. O `OPERACAO.md` (seção 3) ainda diz Buffer: a troca precisa ser registrada lá pelo dono.
- **2 vídeos por dia**, às **12:00** e às **18:00** (America/Sao_Paulo).
- **Postar logo após gerar e validar**, depois que o destino for ativado. **O primeiro envio real de cada destino exige aprovação específica do proprietário** (regra do `virou-viral-manual`): mostre prévia, legenda, destino, privacidade e horário e espere o "pode postar". Só depois desse envio aprovado o fluxo passa a ser automático.
- **Conector em uso:** o proprietário conectou o **Zernio** (contas Virou Viral: TikTok e Página do Facebook). As regras desta skill valem igual para o Zernio e para o Composio.
- **Mínimo de 1 min 20 s (80 s) por vídeo**, para que possam ser monetizados. Verifique os requisitos atuais dos programas de monetização de cada plataforma. Duração não garante monetização.

## 1. Limites das plataformas (confirmados pelo Composio)
**TikTok**
- O app TikTok precisa estar **auditado** pela TikTok para postar em público. Sem auditoria, a API aceita só `privacy_level = SELF_ONLY`, e o upload retorna 403 `unaudited_client_can_only_post_to_private_accounts`.
- Vídeo `SELF_ONLY` **não é público e não rende monetização**. Por isso o TikTok fica bloqueado para postagem automática até a auditoria do app.
- Publicação por URL (`TIKTOK_PUBLISH_VIDEO`) exige URL HTTPS pública e direta. Hospedagem paga não é permitida: se a única forma de ter URL for paga, não publique.
- Antes de publicar, consulte `TIKTOK_QUERY_CREATOR_INFO` para as opções reais de privacidade da conta. Marque `is_aigc=true` em vídeo gerado por IA.
- Não polling agressivo do status: use backoff (5 s → 10 s → 20 s), senão há erro 429.

**Facebook**
- Só **Página do Facebook**, nunca perfil pessoal. A conexão precisa de acesso de gerenciamento à Página e da permissão `pages_manage_posts`.
- `FACEBOOK_CREATE_VIDEO_POST` recebe `page_id` e exatamente uma fonte de mídia (`video` local ou `file_url` direta). Publica com `published=true`.
- Guarde o id retornado (`data.id`) logo após a criação, para verificação posterior.
- Erro de permissão (#10) pode aparecer na verificação mesmo com a publicação feita: confira no painel da Página.

## 2. Conexões (estado atual)
- Facebook: link de conexão gerado; aguardando o dono autorizar. Após autorizar, confirme com `COMPOSIO_MANAGE_CONNECTIONS` (action `list`) que está ativa.
- TikTok: o Composio não tem autenticação gerenciada. O dono precisa criar a configuração própria do app no painel do Composio (`dashboard.composio.dev/~/org/connect/apps/tiktok`) e depois conectar.
- Nenhum destino pode ser usado antes de a conexão aparecer como **ativa**.

## 3. Regras que não mudam
- **Nada de contornar a API.** Proibido: raspagem, cookies de navegador, automação de cliques, tokens extraídos de cookies, MCP para burlar limites.
- **Cota gratuita:** plano Composio For You (US$ 0, sem cartão, 10.000 chamadas de ferramentas por mês). Não use ferramentas instantâneas pagas nem geração hospedada. Se o painel pedir cartão, plano pago ou recarga, **pare e informe**.
- **Sem chave de API da Anthropic.** Use a autenticação da assinatura Claude Pro. Não use `ANTHROPIC_API_KEY` se estiver definida.
- **Declarações:** conteúdo gerado por IA e comercial, conforme a situação real e os campos da plataforma. Nenhuma promessa de renda, nenhum número inventado.

## 4. Fluxo de cada postagem
1. Vídeo gerado em `producao_diaria/AAAA-MM-DD-HHhh-<slug>/final.mp4`.
2. `validar.sh` aprovado (inclui duração mínima de 80 s).
3. Verificar que o destino está conectado e ativo.
4. Publicar: Facebook com `FACEBOOK_CREATE_VIDEO_POST`; TikTok só se o app estiver auditado e o `privacy_level` for público. Caso contrário, registrar o bloqueio e não publicar.
5. Registrar em `producao_diaria/publicacoes.log` (sem segredos): id do vídeo, destino, horário UTC e local, id retornado, status, erro.
6. Idempotência: o id do vídeo (`AAAA-MM-DD-HHhh-<slug>`) é único. Nunca repita um id já publicado.
7. Em erro: pare esse destino e notifique. Não repita sem verificar o status no destino.

## 5. Quando algo bloquear
Não publique de forma improvisada. Entregue o pacote local em `producao_diaria/<pasta>/` (`final.mp4`, `legenda_publicacao.txt`, `publicacao_manual.md`) e informe o que bloqueou:
- conexão Facebook não autorizada ou sem permissão `pages_manage_posts`;
- conexão TikTok não criada, ou app TikTok não auditado (vídeos ficariam só como `SELF_ONLY`);
- cota ou cobrança Composio;
- URL pública ausente para TikTok.
