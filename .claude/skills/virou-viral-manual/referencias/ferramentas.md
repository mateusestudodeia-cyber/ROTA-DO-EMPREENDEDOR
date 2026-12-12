# Ferramentas: como usar sem desperdiçar recursos

## RTK: reduzir ruído do terminal
- Repositório oficial: `https://github.com/rtk-ai/rtk`. Antes de instalar, leia README, licença e instruções da versão vigente. Inspecione o comando de instalação antes de executá-lo. **Não rode scripts remotos cegamente.**
- O manual sugere `rtk init -g` quando compatível. **Neste projeto o gancho é proibido** pelo `CLAUDE.md`: use os comandos `rtk ...` diretamente (ver skill `rtk-economia-tokens`).
- Confirme versão, gancho e ganho com os comandos documentados (`rtk --version`, `rtk gain`).
- Use RTK para saídas longas e rotineiras. Use `rtk bypass` quando precisar inspecionar um log por inteiro ou quando a filtragem puder ocultar erro.
- RTK comprime saídas de comandos. Não reduz todos os tokens do modelo, não aumenta os limites do Claude Pro e não reduz o custo de renderização. Não instale componentes pagos nem habilite recursos comerciais.

## Claude Pro e Claude Code: planejar, não operar loop ilimitado
- Use a autenticação da assinatura Claude Pro ativa. Nada de chave da Console, API paga, créditos extras ou recarga automática.
- Nunca imprima valores secretos em terminal, prompt, log ou Git.
- Antes de automatizar chamadas recorrentes, confirme nas páginas atuais da Anthropic se a modalidade é compatível com o plano e com o ambiente:
  - `https://support.claude.com/en/articles/11145838-using-claude-code-with-your-pro-or-max-plan`
  - `https://support.claude.com/en/articles/8325606-what-is-the-pro-plan`
- Não presuma que uma sessão interativa ficará ligada como servidor, nem que o plano permita geração ilimitada em segundo plano.
- Se a automação recorrente não estiver claramente disponível: gere em sessão interativa um **conjunto finito** de premissas e roteiros originais aprovados. Um agendador local seleciona o próximo item sem chamar o Claude indefinidamente.

## Blender: animação previsível e local
- Use para criar cenas, personagens ou gráficos simples quando o hardware existente renderizar o projeto em tempo aceitável.
- Prefira cena pequena, iluminação consistente, câmera clara e movimentos controlados a uma cena complexa que não termina de renderizar.
- Antes de incorporar modelo, textura, fonte, rig ou animação, **registre origem e licença**. A licença do Blender não cobre assets de terceiros.
- Faça uma renderização de teste curta antes do vídeo inteiro. Preserve o arquivo de projeto e documente os parâmetros de exportação.
- Se o computador não tiver desempenho para animação 3D detalhada: reduza personagens, planos, efeitos e polígonos, ou use 2D/motion graphics. **Não contrate GPU em nuvem.**

## ComfyUI: opcional e apenas local
- Só se rodar no equipamento disponível **e** se o workflow não chamar provedores pagos ou remotos. Desative nós de API, cloud e parceiros.
- Antes de baixar cada modelo ou LoRA, verifique licença, uso comercial, atribuição, restrições, tamanho e requisitos de memória. A licença do código do ComfyUI não licencia os pesos. "Open source" não é sinônimo de uso comercial irrestrito.
- Primeiro um teste pequeno: baixa resolução e poucos quadros, para avaliar tempo, VRAM e consistência.
- **Interrompa** se o workflow tentar conectar-se a serviço pago, exigir chave de API ou descarregar dados sem autorização.

## FFmpeg e ffprobe: montagem e controle técnico
- `ffprobe` inspeciona resolução, proporção, duração, taxa de quadros, codecs e presença de áudio. Veja `validar.sh` na skill `producao-video-custo-zero`.
- FFmpeg faz cortes, montagem, conversão, mistura, legendas e exportação. Confirme que há faixa de áudio antes de operações de áudio: nem todo plano terá som.
- Mantenha os originais. Reencode ao aplicar filtros, inserir legendas ou precisar de cortes precisos. Não normalize, reamostre ou recomprima sem necessidade.
- Depois da exportação, rode `ffprobe` de novo e reproduza o arquivo final. Verifique a licença do build instalado se for redistribuir junto a outro produto (`https://ffmpeg.org/legal.html`).

## Voz e áudio locais
- Voz gravada pelo proprietário ou colaborador autorizado é a alternativa mais simples quando as licenças de TTS local forem incertas.
- Se usar TTS: confirme licença do modelo, licença da voz, uso comercial permitido e condições de atribuição. **Não clone a voz de pessoa real sem consentimento explícito.**
- Voz estável por personagem. Especifique idioma, sotaque, ritmo e intenção em termos simples. Ouça o áudio antes de construir a animação em torno dele. Não dependa de transcrição automática como prova de que a pronúncia ficou correta.

## Conexão social: conector oficial, sem contornar regras
Vale para **Composio** e para **Zernio** (conectado pelo proprietário; contas Virou Viral).
- Antes de conectar contas, confira plano, preço, cotas, política de cobrança e nomes de ferramentas na documentação e no painel atuais. Não suponha que oferta gratuita, cota ou disponibilidade do toolkit permaneçam iguais. Não adicione cartão, créditos, recarga automática ou plano pago; se a configuração exigir algum, **pare**.
- Instale somente o conector/MCP compatível com Claude Code e use o fluxo OAuth oficial. Sem senhas, sem tokens em arquivos do projeto, sem cookies ou raspagem. Credenciais em mecanismo seguro ou variável de ambiente local protegida, fora do Git e dos logs.
- **Facebook:** as ações de publicação são para uma **Página** com as permissões necessárias; não presuma publicação em perfil pessoal. Confirme Página de destino, permissões, estado da mídia, texto e horário. Comece em rascunho ou teste, quando disponível. O primeiro envio real exige aprovação específica do proprietário.
- **TikTok:** o conector não substitui as regras da Content Posting API. Confirme requisitos atuais do app, OAuth, escopos, auditoria, prévia, consentimento e privacidade. Se o app ou o caso de uso não estiver aprovado para publicação pública, **não contorne** com automação de navegador, cliques, upload alternativo ou credenciais extraídas. Exporte o vídeo, a capa e o texto para revisão e publicação pelo app oficial.
- `DRY_RUN=true` por padrão. Em teste, descreva exatamente o que seria enviado sem enviar. Antes de publicar, mostre prévia do vídeo, legenda, destino, privacidade e horário. Não programe publicação automática até o proprietário ativar o destino e os requisitos oficiais estarem atendidos. Em caso de timeout, confira o status antes de tentar de novo.

## Fontes para conferir na implementação
As condições mudam; consulte as versões atuais antes de instalar, conectar ou publicar.
- RTK: https://github.com/rtk-ai/rtk
- ComfyUI: https://github.com/Comfy-Org/ComfyUI
- Blender: https://github.com/blender/blender
- FFmpeg (licenças e builds): https://ffmpeg.org/legal.html
- Composio, planos individuais: https://composio.dev/pricing/for-you
- Composio, toolkit Facebook: https://docs.composio.dev/toolkits/facebook
- Composio, toolkit TikTok: https://docs.composio.dev/toolkits/tiktok
- TikTok Content Posting API: https://developers.tiktok.com/doc/content-posting-api-get-started
- Diretrizes TikTok: https://developers.tiktok.com/doc/content-sharing-guidelines
- Reels em Páginas do Facebook: https://developers.facebook.com/documentation/video-api/guides/reels-publishing
- Permissões Meta: https://developers.facebook.com/docs/permissions
