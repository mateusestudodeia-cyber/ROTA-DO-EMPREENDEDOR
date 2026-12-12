# Controle de qualidade antes de exportar, medição e automação

## Revisão narrativa
- [ ] O problema é compreensível nos primeiros dois segundos?
- [ ] A imagem e a fala se complementam em vez de repetir a mesma informação?
- [ ] A consequência pessoal é específica e crível dentro da ficção?
- [ ] Cada plano muda a informação, o sentimento ou a ação?
- [ ] A virada e o payoff respondem à promessa do gancho?
- [ ] O final fecha a história sem cartela desnecessariamente longa?
- [ ] A chamada para ação, se houver, corresponde ao destino anunciado?

## Revisão visual
- [ ] A identidade de cada personagem permanece estável entre os planos?
- [ ] Mãos, olhos, boca, objetos e roupa se mantêm legíveis em movimento?
- [ ] A direção do olhar e a posição dos objetos respeitam a continuidade?
- [ ] Cada gesto tem começo e fim visíveis?
- [ ] O rosto não se deforma de maneira que distraia ou contradiga a emoção?
- [ ] O enquadramento deixa espaço para legendas e controles da plataforma?

## Revisão de som e texto
- [ ] Todas as falas são audíveis e estão no idioma solicitado?
- [ ] A música fica abaixo das falas e muda no momento certo?
- [ ] Os efeitos sonoros correspondem ao que acontece na imagem?
- [ ] As legendas estão sincronizadas, corretas e legíveis sem áudio?
- [ ] Nenhum texto essencial fica escondido pelos controles do aplicativo?

## Revisão técnica, direitos e publicação
- [ ] O vídeo abre e pode ser reproduzido do começo ao fim?
- [ ] A orientação é vertical e a duração está dentro do objetivo e das regras atuais do destino?
- [ ] Resolução, fps, codecs e faixa de áudio foram verificados com `ffprobe` (`validar.sh`)?
- [ ] Fontes, assets, modelos, vozes e música têm licença documentada para o uso pretendido?
- [ ] A peça está identificada de forma adequada como conteúdo ficcional ou comercial quando isso for exigido?
- [ ] A Página, conta, privacidade, consentimento e permissões foram conferidos antes do envio?
- [ ] O identificador de publicação impede duplicação após timeout?

**Bloqueie a publicação** se houver falha técnica, violação de licença, fala cortada, legenda ilegível, informação enganosa, falta de consentimento ou permissão insuficiente. Registre a falha em `qa.txt`, corrija e gere nova prévia. **Uma pontuação criativa não pode compensar falhas de segurança, direitos ou publicação.**

## Medir e melhorar sem confundir causa e correlação
- Registre por vídeo: data, plataforma, duração, versão do gancho, tema, estilo, CTA e métricas disponíveis.
- Compare retenção nos primeiros segundos, tempo médio assistido, conclusão, replays, compartilhamentos, comentários, salvamentos, visitas ao perfil e cliques. **Separe alcance, retenção e conversão**: são resultados diferentes.
- Teste **uma variável de cada vez** (ex.: dois ganchos para a mesma premissa) antes de concluir que o áudio ou o estilo visual alterou o desempenho. Publique em condições semelhantes e use os dados da própria conta. Não compare contextos muito diferentes como se fossem um experimento controlado.
- Comentários são **pistas qualitativas**, não prova de que toda a audiência reagiu da mesma forma.
- Registre também os vídeos com bom alcance e baixa conclusão, ou boa retenção sem cliques: ajudam a decidir se o próximo teste muda o início, o ritmo, o payoff ou o CTA.
- Não mude a identidade do canal por causa de um único vídeo. Faça ciclos de teste curtos, preserve aprendizados e descarte formatos que falham repetidamente nas métricas que importam. O objetivo de curto prazo pode ser retenção; o de uma campanha, visita ao perfil ou clique. **Não otimize todos os indicadores ao mesmo tempo.**
- Use as métricas do Zernio (`get_post_metrics`, `get_account_metrics`) ou do painel da plataforma. Nunca estime números.

## Automação diária com limites claros
- Um agendador local só funciona enquanto o computador permanece **ligado, conectado e com armazenamento disponível**. Confirme que o equipamento é persistente e pertence ao proprietário; não assuma que Claude Code, uma sessão de nuvem ou uma aba aberta funciona como servidor permanente.
- Comece com execução **manual e `DRY_RUN`**. Só adicione cron ou agendador do sistema depois de validar uma produção completa.
- O job: seleciona premissa ainda não usada, renderiza localmente, valida o resultado, cria prévia e prepara os textos. **Para em qualquer erro ou ambiguidade.**
- Não execute agente em loop contínuo para gerar roteiros com Claude Pro. Se a chamada interativa não puder ser feita dentro dos limites confirmados do plano, use banco finito de roteiros aprovados.
- Não publique automaticamente no TikTok sem os requisitos de publicação aplicáveis. Para Facebook, habilite apenas uma Página que o proprietário controla e aprovou. Mantenha revisão humana até o proprietário configurar explicitamente o destino e as regras de aprovação.
