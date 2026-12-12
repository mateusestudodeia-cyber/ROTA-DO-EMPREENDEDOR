---
name: publicacao-redes-seguras
description: Publicar ou agendar vídeos em Página do Facebook e TikTok pelo Composio, somente dentro das condições gratuitas e oficiais, com DRY_RUN por padrão, prévia, consentimento e identificador de idempotência. Use antes de qualquer envio, agendamento ou rascunho em rede social, ou ao checar se a conexão Composio está dentro da cota gratuita.
---

# Publicação em redes sociais (condições seguras)

## 0. Antes de tudo: o fluxo atual do canal
`OPERACAO.md` (seção 3) define que a postagem diária é feita pelo **Buffer**, e que o Composio é usado para a thumbnail do YouTube. Esta skill descreve o caminho **Composio para Facebook e TikTok**, que só entra em uso se o dono habilitar esse destino. Até lá, a saída é o pacote local pronto para revisão e postagem manual. Não troque o Buffer por Composio sem a decisão do dono.

## 1. Regras absolutas
- **Nada de contornar a API ou a política.** Proibido: raspagem, cookies de navegador, automação de cliques ou toques, tokens extraídos de cookies, ou usar um MCP para burlar a API.
- **Nada de custo novo.** Use só o plano **Composio For You** (Claude/MCP): US$ 0, sem cartão, até 10.000 chamadas de ferramentas por mês. Chamadas de apps param ao atingir a cota gratuita. Não use Instant Tools, geração hospedada, busca paga nem ferramentas cobradas por crédito. A cota de 100.000 chamadas do **Platform Hobby** é do SDK e não vale aqui.
- Se o painel mostrar outro plano, cobrança, pedido de cartão ou uso de créditos: **pare e informe o bloqueio.** Não recarregue nem habilite cobrança.
- **Sem chave de API da Anthropic.** Use a autenticação da assinatura Claude Pro. Se `ANTHROPIC_API_KEY` estiver definida, não use e peça ao dono para remover (valor nunca impresso).

## 2. DRY_RUN por padrão
Todo envio começa em `DRY_RUN=true`: exiba o vídeo, a legenda, a Página ou conta de destino, o horário e o tipo de ação. Espere autorização explícita **para aquele teste**. Depois de uma publicação confirmada e de o dono habilitar conscientemente a rotina, automatize **apenas esse destino**.

## 3. Facebook (somente Página)
- Publique numa **Página do Facebook**, nunca num perfil pessoal.
- Ferramentas Composio: `FACEBOOK_CREATE_VIDEO_POST` (vídeo) e `FACEBOOK_PUBLISH_PAGE_REEL` (Reels). O toolkit aceita arquivo local ou URL direta compatível. Prefira o arquivo local.
- Permissões: a conexão precisa de acesso de gerenciamento à Página e da permissão `pages_manage_posts`. Confirme os escopos no consentimento do Facebook.
- Reels: `video_state` pode ser `DRAFT`, `SCHEDULED` ou `PUBLISHED`. Agendar exige `scheduled_publish_time` em Unix UTC.
- Até 90 s, Reel. Acima disso, post (`facebook_tipo`, como em `OPERACAO.md` 4.4).
- Declare conteúdo gerado por IA e conteúdo comercial **conforme a situação real** e os campos suportados pela plataforma.
- Se não houver app, token, permissão ou autorização da Página: a saída é o pacote local, não um atalho.

## 4. TikTok (somente com app aprovado)
- `TIKTOK_PUBLISH_VIDEO` exige uma **URL pública HTTPS direta**. `TIKTOK_UPLOAD_VIDEO` envia para a caixa de entrada ou inicia publicação direta. Ambos exigem um app OAuth do TikTok configurado pelo dono no Composio.
- Publicação direta exige o app aprovado para `video.publish`. App não auditado fica limitado a `SELF_ONLY` (visível só para a conta).
- Antes de qualquer ação, consulte `TIKTOK_QUERY_CREATOR_INFO` para obter as opções reais de privacidade. Use `is_aigc=true` para vídeo gerado por IA quando aplicável.
- A publicação exige **prévia visível**, **consentimento** e a **escolha de privacidade pela pessoa**. Sem isso, não publique.
- Ferramenta privada para as próprias contas ou da equipe não pode publicar de forma pública automática. Publicação automatizada só se app e caso de uso tiverem as aprovações necessárias.
- Se a URL pública exigir hospedagem paga, **não publique**. Não crie conta de hospedagem nem publique URL privada.

## 5. Quando faltar requisito
Produza o pacote local em `producao_diaria/<pasta>/`:
- `final.mp4` (já validado por `validar.sh`), `capa.jpg`, `legenda_publicacao.txt` com texto e hashtags.
- Um `publicacao_manual.md` com o passo a passo para a pessoa postar no app oficial.

Entregue também o que bloqueou: status do OAuth, permissões da Página, aprovação do app TikTok, URL pública, cota Composio.

## 6. Idempotência e registro
- Use um **identificador por vídeo** (`AAAA-MM-DD-<slug>`) em todo envio. Repetir o mesmo id não pode postar de novo.
- Registre em `producao_diaria/publicacoes.log` (sem segredos): id, destino, horário, status, erro.
- **Em erro, pare e notifique.** Não repita a publicação sem antes verificar o status no destino.
- Nunca grave tokens em arquivo, log, código ou relatório.

## 7. Checklist antes de qualquer envio real
- [ ] DRY_RUN exibido e aprovado para este vídeo específico.
- [ ] `validar.sh` aprovado e revisão manual feita.
- [ ] Destino é Página (Facebook) ou app aprovado (TikTok), e o dono habilitou esse destino.
- [ ] Cota Composio For You confirmada; nenhuma cobrança ou crédito em uso.
- [ ] Nenhuma promessa de renda, nenhum número inventado, marca de terceiros só com autorização.
- [ ] Identificador de idempotência definido.
