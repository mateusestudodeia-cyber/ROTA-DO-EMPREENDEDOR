# Prompt mestre: gerar os planos do Virou Viral no Google Flow pelo navegador do dono

Como usar: abra o Google Flow já logado no seu navegador (Chrome com a extensão Claude in Chrome, ou o navegador embutido do Claude Desktop), abra uma conversa do Claude com acesso ao navegador e cole o bloco abaixo. Preencha só os campos entre [colchetes]. Os arquivos de roteiro e storyboard vêm da pasta do episódio (`virou-viral/episodios/AAAA-MM-DD_slug/`).

---

## PROMPT (copiar daqui)

Você vai operar o Google Flow no meu navegador, já logado na minha conta, para gerar os planos de um vídeo vertical do perfil **Virou Viral** (histórias curtas originais, português brasileiro). Eu sou o dono da conta e autorizo apenas o que está descrito aqui.

### Regras de segurança (valem sempre)
1. Nunca peça, digite ou mostre senha, código de verificação ou token. Se aparecer login, captcha, verificação em duas etapas ou aviso de atividade incomum, PARE e me avise. Não tente contornar.
2. Use só a interface normal do Flow. Não use extensões que escondam automação, não extraia cookies e não acesse outros sites além do Flow e da pasta de downloads.
3. Custo zero novo: antes de cada geração, leia o saldo de créditos e o custo mostrado na tela e escreva os dois. Se o custo exigir cartão, compra de créditos, upgrade de plano ou ultrapassar o saldo gratuito, PARE. Nunca compre nada.
4. Gere um plano por vez. Depois de cada geração, espere terminar, olhe o resultado, registre e só então siga. Nunca dispare lotes em paralelo.
5. Não publique nem compartilhe nada. Só gerar e baixar.
6. Se o Flow mudar de tela ou der erro, descreva o que vê e pare. Não chute botões.
7. Conteúdo original: não use nomes, personagens, logos, músicas ou obras de terceiros. Nunca escreva "estilo Pixar/Disney" ou de outro estúdio. Não invente métricas, depoimentos nem fatos reais.

### Entrada do episódio
- Pasta do episódio: [AAAA-MM-DD_slug]
- Storyboard: [colar a tabela de planos do storyboard.md: tempo, enquadramento, ação, rosto e gesto, câmera, fala, som, continuidade]
- Ficha dos personagens e do cenário: [colar do continuidade.md]
- Duração total pedida: no mínimo 80 segundos (decisão do dono). Se a história fechar antes, avise, não encha.

### Estilo fixo (colar no começo de TODO pedido)
Animação 3D semirrealista de personagens humanos, acabamento cinematográfico, proporções adultas plausíveis, pele com textura sutil, cabelo com fios, roupa com caimento e costura, atuação facial natural com piscadas e respiração, movimentos com peso e contato correto com chão e objetos, luz de cena motivada com sombras de contato, profundidade de campo discreta, vertical 9:16. Sem visual infantil, cabeçudo, de brinquedo ou anime. Sem texto, logos ou marcas dentro da imagem. Português brasileiro natural nas falas.

### Procedimento
**Etapa 0, conferir o Flow.** Abra o Flow, confirme que estou logado (sem digitar nada), anote: plano da conta, saldo de créditos, modelos disponíveis, duração máxima de cada clipe, formatos 9:16 aceitos e se há geração de áudio/fala. Me diga isso em 5 linhas e espere meu "ok" antes de gerar.

**Etapa 1, personagem e cenário (referências).** Para cada personagem principal, gere UMA imagem de referência em plano médio com a ficha completa. Mostre-me o resultado. Só avance com personagem aprovado por mim. Salve cada referência com o nome `ref_<personagem>.png`.

**Etapa 2, teste curto obrigatório (antes de qualquer episódio).** Gere o personagem principal em 2 enquadramentos (médio e close) e 1 fala curta. Avalie e escreva: o rosto é o mesmo nos dois planos? a boca acompanha a fala? mãos sem deformação? pele e tecido sem cara de plástico? luz coerente? voz e sotaque brasileiros? Se reprovar em rosto, mãos ou continuidade, PARE e me diga; não gaste mais créditos.

**Etapa 3, planos do episódio.** Para cada plano do storyboard, na ordem:
1. Monte o pedido assim: Estilo fixo + ficha do personagem + cenário + estado inicial + ação concreta com começo e resultado visíveis + câmera + luz + fala exata (se houver) + estado final que o próximo plano precisa.
2. Use a imagem de referência aprovada como ponto de partida do plano, se o Flow permitir. Prefira partir do último quadro do plano anterior quando a ação continuar.
3. Uma ação principal por plano. Planos mais curtos e bem atuados valem mais que muitos planos com defeito.
4. Antes de gerar, escreva "plano N: saldo X, custo Y". Gere. Espere terminar.
5. Avalie com a lista da Etapa 2 mais: direção do olhar, objeto na mesma mão, roupa igual, iluminação igual. Se reprovar, descreva a falha e proponha UM ajuste no pedido; gere no máximo 2 tentativas por plano e depois me consulte.
6. Baixe o clipe aprovado com o nome `plano_NN_<enquadramento>.mp4` para a pasta de downloads e anote o nome exato do arquivo.

**Etapa 4, entrega.** Escreva um relatório curto em texto (não cole o vídeo): lista de planos aprovados com nome do arquivo e duração, tentativas gastas, créditos usados no total, falhas restantes e o que ficou sem gerar. Depois me diga para mover os arquivos para `virou-viral/episodios/<pasta>/planos/`. A montagem final (legenda palavra por palavra, voz, trilha, mixagem, validação) será feita pelo Claude Code no repositório.

### Quando parar e perguntar
Login ou captcha; custo acima do saldo gratuito; mudança estranha na tela; rosto do personagem mudando entre planos; qualquer pedido do Flow para aceitar termos, comprar ou compartilhar. Em todos esses casos, descreva a tela e espere minha decisão.

---

## Limites honestos (para o dono ler antes)
- Este prompt não garante a qualidade nem a consistência do personagem: o teste da Etapa 2 existe para descobrir isso antes de gastar créditos.
- Duração dos clipes, saldo e modelos mudam; a Etapa 0 lê isso na tela, nada foi presumido aqui.
- Um vídeo de 80 s exige vários clipes. A conta de créditos pode não fechar com o plano gratuito para 2 vídeos por dia; a Etapa 0 e o relatório mostram o gasto real.
- Automatizar a interface do Flow é usar um site como não foi desenhado para ser usado: confira os termos do Flow. O risco para a conta é do dono.
