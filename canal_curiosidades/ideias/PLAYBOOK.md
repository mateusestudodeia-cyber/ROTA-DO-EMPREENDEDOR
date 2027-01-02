# Playbook de roteiro e edição (resumo do guia "Vídeos curtos que prendem a atenção", 20/12/2026)

Fluxo: pergunta interessante → apuração → promessa precisa → narração natural → prova visual → edição que progride → resposta satisfatória → revisão.
Prioridade em conflito: segurança/direitos e ordens explícitas do dono > evidência verificável > identidade do canal > clareza > retenção > estética.

## PAUTA OBRIGATÓRIA (ordem do dono, 01/01/2027; vale sobre qualquer outra regra deste arquivo e sobre o backlog)
- FOCO: onde está a multidão. Futebol (seleções, clubes, Copa, jogadores em alta), artistas e música em alta, filmes e séries em alta, polêmicas documentadas, notícias e fofocas públicas verificáveis, e o que está no hype da semana.
- PROIBIDO como tema principal: curiosidade de ciência, espaço, planetas, Terra, mar, oceano, animais, corpo humano, história antiga, e qualquer "peixe pequeno" que quase ninguém pesquisa. Não publicar mais esses temas, mesmo que estejam no backlog (ep 058 polvo foi um erro de pauta; não repetir).
- REGRA (ordem do dono, 01/01/2027): só entra tema que esteja EM ALTA e tenha público muito grande. Pergunte "quantas pessoas estão procurando e assistindo isso agora?". Se a resposta for poucas, o tema não serve, mesmo que o fato seja interessante. Tema de nicho, por mais verdadeiro que seja, é descartado.
- Fato sempre verificável e com fonte clara. Nada de boato, vida privada, saúde ou acusação sem prova. Polêmica = disputa pública documentada (ex.: quem é o maior artilheiro, contagens diferentes, decisões públicas), nunca invenção.
- Temas em alta: buscar no Tavily, uma busca de termômetro por disparo, "assuntos em alta hoje no Brasil" ou "notícias de futebol e música hoje", e escolher o gancho com fato verificado e data.
- O backlog de ciência está arquivado para esta rotina: não escolher nenhum item dele. Escolha de um tema novo de grande público.

## 0. APRENDIZADO A CADA EPISÓDIO (obrigatório, objetivo do dono: viralizar e monetizar)
Formato mantido por ordem do dono: vídeos de 80 a 89 s. Dados de 21/12: ~50% saem em 2 s, 5 a 19% chegam a 10 s, ~3% chegam a 50 s. O gargalo é o início.
- Antes do roteiro: mcp__Zernio__get_post_metrics (profileId 6b1d7bfa230bf6b8d369a5ec, include=retentionCurve, últimos 5 episódios publicados há mais de 6 h). Anote no diario.md 1 linha: qual gancho reteve mais aos 2 s e aos 10 s.
- Repita o padrão do gancho que mais reteve; troque o que reteve menos. Mude UMA variável por episódio (gancho, primeira imagem, música, ritmo) e anote qual.
- Primeiros 3 s: sem introdução, sem logo, sem "olá"; a primeira fala já é o contraste ou a pergunta concreta, com a primeira legenda e a imagem forte no quadro 1.
- A cada ~15 s uma virada visual ou uma micropergunta nova (os dados mostram queda contínua até 40 s).
- Se não houver métricas ainda, siga sem travar. Nunca atrase o post por isso.

## 0i. REGRA DO DONO (02/01/2027): IMAGENS REAIS DO ACONTECIMENTO EM TODO VÍDEO (lições do vídeo de referência MC Livinho/MC Pedrinho)
O que o vídeo de referência fazia (medido no Dissect, ver estudo/REF_VIRAL_001_dissect.md): 30 planos em 68 s (25,5 cortes por minuto, plano médio de 2,3 s), primeira palavra no segundo 0,0, fala a cerca de 200 palavras por minuto, manchete com a história inteira no quadro 1, IMAGEM REAL DO ACONTECIMENTO em quase todo plano e ilustração só para o que é abstrato, música alta (cama só 1,8 dB abaixo da voz), pergunta pessoal no fim.
O QUE APLICAR (obrigatório a partir do próximo vídeo):
1. IMAGEM REAL EM QUASE TODO PLANO: fotos reais das pessoas, jogos, estádios, cidades e eventos do tema. Só fontes LICENCIADAS: Wikimedia Commons (CC, com crédito e licença no creditos_broll.json), NASA, Met. Proibido usar vídeo, foto ou áudio de TV, portais, redes sociais ou YouTube de terceiros: o vídeo de referência usou imagem alheia e isso derruba a conta e corta monetização; NÃO copiar essa parte.
2. CORTE A CADA 2 A 3 SEGUNDOS: cada beat leva 2 a 3 imagens em sequência (broll como LISTA, cada item com de/ate dentro do beat; o Episodio.tsx aceita lista), beats curtos (20 a 25 palavras), 12 a 16 beats por vídeo, pelo menos 10 imagens reais diferentes. Zoom lento em cada foto (já no motor).
3. ANTES DE ESCOLHER O TEMA, teste a oferta de imagens: `motor/broll.py <pasta> --listar` ou busca no Commons; se o tema não tiver pelo menos 8 imagens reais utilizáveis (sem marca, de boa resolução, rosto só de pessoa pública citada), TROQUE O TEMA por outro da fila. Prefira temas com boa cobertura no Commons (Copas do Mundo, jogadores em campo, seleções, estádios, cidades, artistas em shows com licença livre).
4. Cartão/ilustração só para o abstrato (placar, número, comparação). Nunca um beat inteiro de cartão se houver foto possível.
5. PRIMEIRA PALAVRA EM 0,0 s e manchete com a polêmica inteira no quadro 1.
6. Se o Commons responder 429: tentar 3 vezes com `sleep 60` entre elas; persistindo, publique com o que tiver (cartões + as fotos já baixadas). Nunca perder o slot por falta de foto.
7. Registrar no diário quantas imagens reais foram usadas e a fonte; meta: 10 ou mais por vídeo, aumentando a cada episódio.
9. FONTE NO CANTO DO VÍDEO: obrigatório, ver seção 0j (campo 'fonte_tela' no EPS).
8. Teste pendente (só com render de comparação antes de ligar): música mais alta (cama 3 a 4 dB abaixo da voz) e fala mais rápida (velocidade 1.05 a 1.1).

## 0i-B. MÁXIMO DE IMAGENS REAIS (ordem do dono, 02/01/2027, "é regra"; vale acima de qualquer número menor do prompt)
- Quantidade: use o MÁXIMO de imagens reais que o tema permitir. Piso 10; meta 20 ou mais por vídeo; 3 a 4 imagens por beat; troca a cada 2 s ou menos quando houver material. Nenhum beat só com cartão se houver foto possível.
- Tipos: fotos (tipo 'photo') E trechos de vídeo licenciado (tipo 'video') do Wikimedia Commons e da NASA, cortes curtos de 2 a 4 s (de/ate dentro do beat). Em cada beat tente primeiro vídeo licenciado, depois foto.
- Busca larga: para cada beat, 2 a 3 consultas diferentes em inglês (nome da pessoa, competição, estádio, ano, evento) e use vários picks diferentes da lista, sem repetir a mesma imagem.
- Só licenciado, com crédito em creditos_broll.json. Nunca mídia de TV, portal, rede social ou YouTube de terceiros.
- Diário: registre "imagens reais: N (fotos X, vídeos Y)"; cada episódio deve ter mais do que o anterior até esgotar o material do tema.

## 0j. FONTE NO CANTO DO VÍDEO (ordem do dono, 02/01/2027)
Todo episódio mostra a fonte principal, pequena, no canto superior esquerdo, durante o vídeo inteiro, no formato "Fonte: link". No EPS coloque o campo 'fonte_tela': 'dominio.com/caminho-curto' (a fonte mais forte do tema, domínio e caminho curtos, até cerca de 45 caracteres, sem https://). O motor (produzir.py -> props.fonteTela -> Episodio.tsx) desenha o texto. Use só a URL real que você abriu ou viu na busca; nunca invente link. As demais fontes continuam em 'fontes' e no diário.

## 0h. ESCALA DE POLÊMICA (ordem do dono, 02/01/2027: "temas mais polêmicos, público ainda maior, melhorar a cada vídeo")
Escolha SEMPRE o tema mais discutido que passe nos limites de 0f. Pontue de 0 a 5 e produza só o de maior nota:
1. RIVALIDADE: o público já está dividido em dois lados (Pelé x Maradona x Messi x Cristiano Ronaldo; Flamengo x Corinthians x Palmeiras x São Paulo em títulos e torcida; Brasil x Argentina; Marta x Cristiano). Lado A x lado B com números oficiais.
2. "QUEM É O MAIOR?" de esporte e música, com ranking por critério público (títulos, recordes, vendas certificadas, prêmios, streams oficiais), mostrando que o vencedor muda conforme o critério.
3. DINHEIRO DE FAMOSO E DE CLUBE: patrimônio/ganhos só de fontes públicas (Forbes, balanços, contratos divulgados). Ex.: quanto ganha um jogador x um professor; clube mais rico do Brasil pelo balanço.
4. MITO QUE TODO MUNDO REPETE sobre futebol, música, internet, dinheiro, IA, com desmentido.
5. TEMA DA SEMANA: o que o termômetro (0e/0f) mostrar de mais buscado.
NOTA: +1 se a pergunta divide o público 50 a 50; +1 se o número surpreende; -5 (proibido) se exigir boato, acusação, política partidária, religião ou vida privada.
MELHORIA EM CADA VÍDEO (cumulativa):
- Título = provocação em forma de pergunta de lado ("Pelé ou Messi: quem tem mais gols oficiais?"), até 70 caracteres.
- Primeiros 2 s: a frase mais forte, sem introdução; cartão de abertura com os dois nomes e o placar do debate.
- Meio do vídeo: um "virada de número" (o critério que inverte o resultado) por volta de 40 s para segurar a retenção.
- Fecho: pergunta de lado ("Time A ou time B?") + peça o voto no comentário; na legenda repita a pergunta.
- Compare no diário o RESULTADO (views, comentários, compartilhamentos, retenção aos 5 e 30 s) com o anterior e mantenha o que subiu.

## 0g. ORDEM DO DONO (01/01/2027, 17h): TODOS OS VÍDEOS NESTE ESTILO; SEM PLANETA/ESPAÇO
Esta seção SOBREPÕE qualquer regra anterior de "2 de 4 slots de ciência clássica" e os tipos A/B/C de espaço.
- Os 4 slots do dia vêm da pauta 0f e 0e: polêmica documentada, artistas e atletas, assunto em alta, futebol/Copa, IA/tecnologia, dinheiro, história e superação, mito x fato de público grande.
- PROIBIDO até nova ordem: planetas, Sistema Solar, Lua, Sol, Via Láctea, núcleo da Terra e astronomia em geral. O dono disse: "ninguém tá nem aí pra planeta".
- Modelo aprovado pelo dono: ep 059 "Neymar passou o Pelé? Depende de quem conta" (dois lados com números, fontes atribuídas, fecho "Time X ou time Y? Comenta"). Repetir esse formato com outros temas.
- Se o Commons (fotos) estiver bloqueado (429), produza só com cartões e números; não pare o slot.
- Ao escolher o tema, ignorar itens de espaço do backlog (58–70 e afins).

## 0f. POLÊMICA DOCUMENTADA, ARTISTAS E ASSUNTOS EM ALTA (ordem do dono, 01/01/2027; polêmica gera comentário e compartilhamento)
FOCO DESTA PAUTA: o que está em alta AGORA, o que divide opinião, e gente famosa (esporte, música, internet). Meta: o espectador para, discorda ou concorda e comenta.
O QUE PODE (sempre com fonte pública e verificável, datada):
1. DEBATE COM DADOS: comparação de números oficiais que rende discussão ("Pelé, Maradona e Messi: quem tem mais títulos e gols oficiais?", "Neymar passou o recorde de gols do Pelé? Depende de como se conta: a CBF e a FIFA contam diferente"). Mostrar os dois lados com os números e devolver a pergunta ao público ("Pra você, quem é o maior? Comenta.").
2. FATO POLÊMICO JÁ DOCUMENTADO: episódios públicos e registrados (ex.: "a mão de Deus" de Maradona em 1986, que ele mesmo admitiu; o 7 a 1; a decisão da União Astronômica Internacional de 2006 que tirou Plutão da lista de planetas; a Bola de Ouro 2024 e a ausência do Real Madrid na cerimônia). Contar o que aconteceu, com data e fonte, sem tomar partido.
3. ARTISTA OU ATLETA, carreira e recordes: números públicos (premiações, paradas, títulos), "como começou", virada de carreira, com atribuição ("segundo a Billboard", "segundo a FIFA"). Ex.: primeira brasileira a liderar a parada global do Spotify (Anitta, 2022) [V].
4. MITO SOBRE FAMOSO OU ASSUNTO QUENTE, desmentido com fonte.
5. TERMÔMETRO DIÁRIO: busca Tavily "assuntos em alta hoje no Brasil" e "polêmica da semana esporte música"; se houver fato verificável de fonte séria, use como gancho do dia (tema quente vale mais nos primeiros 10 dias).
O QUE NÃO PODE (o canal e as plataformas derrubam, e pode ser crime ou injúria):
- Boato, fofoca, vida privada, saúde, relacionamentos, processos em andamento sem decisão, acusações. "Segundo fulano" não legitima boato.
- Política partidária e eleições. Religião. Tragédias com vítimas identificáveis. Menores de idade.
- Tomar partido em briga ("X é culpado"). Mostrar fatos e os dois lados.
- Vídeo, áudio ou foto de terceiros sem licença; rosto de pessoa real gerado por IA; fala inventada atribuída a alguém. Usar fotos licenciadas do Wikimedia Commons (com crédito), gráficos e cartões nossos.
- Qualquer fato sem duas fontes sérias quando envolver uma pessoa real.
COMO CONTAR: manchete no quadro 1 com a polêmica inteira e uma palavra em destaque; fala em história (situação → conflito → o que dizem os números → o que ficou decidido/em aberto); dois lados com dado; fecho com pergunta que divide ("Time Pelé ou time Messi? Comenta.").
SELETOR DO DIA: 2 dos 4 slots devem ser desta pauta (polêmica documentada, artistas/atletas, assunto em alta); os outros 2, ciência clássica. Registrar a categoria no diário e comparar comentários, compartilhamentos e retenção depois de 10 episódios.

## 0e. PAUTA POR DEMANDA DE PÚBLICO E HISTÓRIA COM PERSONAGENS (lição do vídeo viral de referência; análise completa em estudo/REF_VIRAL_001_dissect.md)
Ordem do dono (01/01/2027): os temas precisam ter muita gente por trás, gente que já quer ver aquele assunto. O conteúdo em si importa tanto quanto edição e roteiro.
O que o vídeo de referência fez: assunto com fãs prontos (funk, dois artistas famosos), história de gente com conflito e virada (o desconhecido estoura antes do famoso; gratidão; sucesso juntos), manchete com a história inteira no quadro 1, prova em imagem real a cada frase, plano a cada ~2 s, voz rápida (~200 palavras/min), fecho com pergunta pessoal ao espectador.
COMO APLICAR (sem copiar conteúdo de terceiros, sem falsidade):
1. MIX DE PAUTA: dos 4 slots do dia, 2 devem ser de TEMA DE GRANDE PÚBLICO e 2 dos nossos tipos comprovados (escala contra a Terra, mito contra fato, recorde). Anote no diário a categoria do episódio para comparar depois.
2. TEMAS DE GRANDE PÚBLICO no Brasil (sempre com dado verificável e fonte): futebol e Copa do Mundo, música e artistas brasileiros (só fatos públicos documentados), dinheiro (Pix, salário, inflação, como bancos e juros funcionam), tecnologia e IA, games, animais, corpo e saúde (sem recomendação médica), histórias de superação de pessoas reais com fonte, grandes mistérios e acontecimentos históricos famosos.
3. TERMÔMETRO: no disparo, UMA busca extra no Tavily (exceção autorizada ao limite de 4; ~US$ 0,008), do tipo "assuntos em alta hoje no Brasil" ou "curiosidades em alta esta semana", para escolher um gancho de um assunto que já está na boca do povo. Só usar se houver fato verificável e fonte; nunca boato.
4. NARRATIVA COM PERSONAGENS: sempre que o tema tiver uma pessoa, conte como história (personagem quer algo → obstáculo → virada → resultado com dado) em vez de lista de fatos. Manchete com a história inteira no primeiro quadro, uma palavra em destaque.
5. FECHO PESSOAL: a pergunta final fala da vida do espectador ("Você já ...? Conta aqui.").
6. RITMO: mudança de imagem a cada ~2 a 3 s; fala viva, com pitch variado; música de fundo sempre presente, mas sem cobrir a voz.
LIMITES: não usar vídeo, foto ou áudio de terceiros sem licença (usar Wikimedia Commons, NASA, Met, nossas artes). Pessoas reais: só fatos públicos e documentados, com fonte; nada de boato, vida privada, saúde ou acusação. Nada falso, mesmo que pareça render mais.
EXPERIMENTO: comparar, depois de 10 episódios de cada categoria, as visualizações e a retenção de "grande público" contra "ciência clássica", e manter o que render mais (registrar no diário como RESULTADO).

## 0d. ESTUDO DE EDIÇÃO, ROTEIRO E FORMATOS (01/01/2027; fontes = blogs de ferramentas e dados do próprio canal; o que vale é testar no canal)
DADOS NOVOS DO FACEBOOK (30 e 31/12): três posts chegaram a 5,3 mil a 5,6 mil visualizações: "Existe uma tempestade maior que a Terra" (5609; 36 curtidas), "Se toda a água do ar caísse de uma vez, cobriria a Terra com 2,5 cm" (5578; 57 curtidas) e "A Lua parece maior no horizonte. Ela não é." (5339; 38 curtidas; 4 compartilhamentos). Os do dia seguinte caíram para 100 a 1200 visualizações.
O QUE OS CAMPEÕES TÊM EM COMUM (22/12, 23/12 e 30/12, 8 de 8): (1) COMPARAÇÃO DE ESCALA COM A TERRA ou COM ALGO DO DIA A DIA ("maior que a Terra", "cobriria a Terra com 2,5 cm", "mais longe do centro da Terra"); ou (2) DERRUBAR UM SENSO COMUM que o espectador já carrega ("a Lua parece maior... não é", "o maior deserto não é o Saara"); (3) título que já entrega a surpresa em 6 a 12 palavras; (4) tema com imagem forte (planetas, Lua, Terra).
OS FRACOS: curiosidade abstrata, sem algo grande para visualizar ou sem crença prévia para derrubar (coração, estação espacial, Via Láctea x Andrômeda, Sol gira). Conclusão de pauta: priorize (A) ESCALA vs Terra, (B) MITO vs FATO de algo que todo mundo acredita, (C) RECORDE superlativo do Sistema Solar ou da Terra. Rebaixe o resto.
EDIÇÃO (evidência fraca, testar no canal): mudança visual a cada 3 a 5 segundos (corte, zoom, troca de b-roll, cartão de texto), legenda sempre queimada no vídeo (muita gente assiste sem som), primeiros 3 s com o elemento mais forte. Não ficar mais de 5 s com a mesma imagem parada. Conferir no QA a contagem de mudanças visuais por beat.
FORMATOS PARA ALTERNAR (um por slot, anotar no diário qual formato foi): MITO ("Todo mundo acha X. Não é.") · ESCALA ("Quantas Terras cabem em...") · RECORDE ("O maior/mais quente/mais frio...") · "E SE" ("Se toda a água do ar caísse...") · PERGUNTA-PARADOXO ("Por que o planeta mais perto do Sol não é o mais quente?").
FECHO: o último quadro devolve a imagem do primeiro com a resposta, e a pergunta final convida ao comentário ("Você achava que era X? Conta aqui.") ou ao envio ("Manda para quem ainda acredita nisso").
REGRA DE PAUTA (SUBSTITUÍDA pela ordem do dono em 01/01/2027, ver bloco "PAUTA OBRIGATÓRIA" no topo): a regra de 3 de 4 slots com A, B ou C não vale mais. O slot da manhã continua sendo o mais forte (o público acorda e rola o feed).

## 0c. PESQUISA DE VIRALIZAÇÃO (29/12; fontes: página de transparência da Meta e blogs de marketing, números dos blogs são indicativos, não provados)
- Oficial (Meta, Reels do Facebook): o ranking prevê a chance de o espectador assistir até o fim, de pular e de esconder. Conclusão: completar e não pular valem mais que curtir.
- Padrão mais citado nos ganchos de vídeos educativos: AUTORIDADE ou fato concreto + LACUNA DE CURIOSIDADE (a resposta retida) + PROMESSA cumprida no fim. A promessa tem que ser paga; gancho que não se cumpre derruba retenção.
- A decisão de ficar ou sair é tomada em 1 a 2 segundos. Primeira frase = a surpresa; primeira imagem = a mais forte.
- No TikTok, cada vídeo novo é testado numa audiência pequena; só amplia se o pessoal assiste até o fim e revê. Nossos 80 a 89 s completam pouco (1 a 2%). Se o dono permitir, testar versões mais curtas é a alavanca mais forte; enquanto isso, comprimir o meio: cortar enchimento e entregar a resposta parcial cedo.
- Teste prático de cada roteiro: "alguém mandaria isto para um amigo?" Se não, reescreva o ponto central.
- LIMITE INEGOCIÁVEL: não publicar afirmação falsa ou enganosa para viralizar. Viralize pela verdade mais surpreendente e pela melhor embalagem. Falsidade gera derrubada de alcance e remoção da conta e destrói a confiança do canal.
- Não repetir tema já publicado (confira episodios/ e diario.md), exceto refilme explícito.

## 0a. REGRA DE OURO: CADA VÍDEO TEM QUE SER MELHOR QUE O ANTERIOR (ordem do dono: viralizar)
Em todo episódio, antes de escrever:
1. Abra no diario.md as 3 últimas linhas e as métricas do Facebook dos últimos posts (get_post_metrics). Identifique o MELHOR e o PIOR deles e o motivo provável (tema, título, gancho, retenção aos 2, 5 e 10 s).
2. Escolha UMA melhoria concreta para este episódio e registre no diário como "MELHORIA: ..." (ex.: abertura mais curta, título sem ressalva, imagem de acervo mais forte no gancho, virada visual a cada 15 s, fecho com pergunta).
3. Escreva 3 aberturas e 3 títulos; fique com os mais fortes e descarte o resto. Pergunte-se: "um desconhecido para de rolar a tela por isso?" Se não, reescreva.
4. Roteiro: um fato forte por bloco, nenhum bloco de enchimento, payoff claro, fecho com pergunta que gere comentário.
5. Visual: cada beat com imagem real que prova a fala; a imagem do primeiro segundo é a mais forte do vídeo.
6. Depois de publicado (no disparo seguinte): compare as métricas com o episódio anterior e anote "RESULTADO: melhorou/piorou em X" para a rotina seguinte repetir o que deu certo e abandonar o que não deu.
Nada disso atrasa o post: se faltar tempo, publique a versão que passou no QA.

## 0b. O QUE JÁ FUNCIONOU (dados reais do Facebook, 12 a 29/12; use como molde)
Melhores posts (5,5 mil a 6 mil visualizações, 33 a 98 curtidas, até 13 seguidores novos): 016 maior deserto não é o Saara (continente de gelo); 017 a Lua se afasta da Terra e um laser mede; 018 Mercúrio, o planeta mais perto do Sol, guarda gelo; 019 o Everest não é o ponto mais longe do centro da Terra; 015 dia de Vênus maior que o ano.
Padrão: um recorde ou "o óbvio está errado" sobre planeta, Terra ou espaço, com a surpresa JÁ na primeira frase do título, sem hedge. Retenção do melhor: 52% aos 5 s, 32% aos 10 s, 15% aos 30 s.
Posts fracos (450 a 1000 visualizações): títulos com ressalva ("depende de um detalhe", "estimativa de um estudo de 2015", "cerca de"), temas abstratos ou sem imagem forte (nuvem, nêutrons, Brasil e África). Dica: a ressalva vai na FALA e na legenda do corpo, o TÍTULO é a afirmação limpa e concreta.
Regras novas:
- Prefira temas de espaço, planetas, recordes da Terra, "o maior/mais longe/mais frio", e o senso comum errado. Evite temas sem imagem de acervo forte.
- Título curto (até 70 caracteres), uma afirmação surpreendente, sem "depende", sem "estimativa", sem "cerca de". Ex.: "A Lua está se afastando da Terra, e um laser mede isso."
- Legenda do Facebook: título + uma pergunta direta que convide ao comentário (comentários estão em quase zero), depois as hashtags.
- No Facebook o gancho dos 2 primeiros segundos segurou 83%; mantenha primeiro quadro forte e frase de abertura curta.
- TikTok segue com ~170 visualizações por vídeo, retenção pior. Não mude o formato por causa dele; priorize o que funciona no Facebook.

## 1. Antes de escrever (3 linhas + ledger)
- PROMESSA (o que o espectador entende no fim), PERGUNTA MOTRIZ (lacuna concreta), PAGAMENTO (a resposta). Pergunta específica, nunca "o que está acontecendo?".
- Escolha por: interesse, evidência, explicabilidade, visualidade.
- Ledger de afirmações: cada fato central = frase, fonte, data, limite. Sem fonte clara/divergente = sai ou vira "segundo [fonte]". Nunca "foi comprovado" se são "relatos". Número: unidade, período e denominador corretos; use a data da fonte.

## 2. Estrutura em 6 movimentos (cada bloco acrescenta algo)
1 abertura com sinal concreto (objeto, resultado, contraste) · 2 pergunta + promessa · 3 contexto mínimo · 4 duas/três pistas em progressão (uma micropergunta por bloco, respondida antes da próxima) · 5 resposta + o que os fatos permitem/NÃO permitem · 6 fecho que volta à pergunta inicial; CTA curto e específico só depois ("Qual detalhe você entendia diferente?"), nunca "curte, segue, compartilha".
Dois blocos seguidos com a mesma função: funda ou remova. Frase que repete o que já foi dito: corte.

## 3. Gancho (4 canais apontando para a MESMA ideia)
Imagem inicial legível + fala + texto curto na tela + som. Formas: contradição ("Parece X, mas o detalhe é Y"), pergunta concreta, resultado primeiro, comparação antes/depois, escala. Teste: entendo o tema no 1º contato? a promessa é verdadeira e respondida? o 1º plano ilustra a fala?
PROIBIDO: "você não vai acreditar", "isso vai mudar tudo", "assista até o final", "o segredo que esconderam", contagem regressiva artificial, pergunta de resposta óbvia, 1º quadro preto/logo.
Escreva 3 aberturas (contradição, pergunta, demonstração visual) e escolha a mais forte e verdadeira.

## 4. Escrita para a boca
Esqueleto de uma frase por movimento, depois a fala. Frases curtas, verbos concretos, palavras cotidianas; explique termo técnico logo após usá-lo. Ênfase só na informação nova. Pontuação = respiração. Números por extenso. Tom conversacional, não locutor de trailer. Calibre duração pela fala real (medida do áudio), não pelo cálculo.

## 5. Visual (storyboard áudio → imagem)
Cada fala ganha uma função visual: mostrar o objeto, localizar (mapa), provar, comparar, tornar o mecanismo visível ou pausa. B-roll tem que provar/explicar o beat; ilustração identificada como ilustração; nunca imagem de arquivo/IA como registro do evento. Alterne modos: narração, detalhe, comparação, mapa, dado. Ritmo = mudança de informação, não só velocidade de corte. Texto de tela curto e grande (rótulo, nome, data), longe das bordas e da UI; no máximo uma família tipográfica para título/legenda. Gráfico: unidade, período, fonte, eixo sem truncar. Corte seco por padrão.

## 6. Áudio
Voz à frente; música baixa e com função (energia/expectativa/contraste), abaixa sob a fala; tema delicado = trilha discreta ou nenhuma. Efeito só marca ação/transição. Música só com licença para todas as plataformas.

## 7. Legenda e publicação
Até duas linhas curtas, por unidade de sentido, contraste forte, poucas palavras destacadas; conferir nomes e números. Título = promessa verdadeira (escolher entre 3 versões: direta, pelo ângulo, pela consequência); sem MAIÚSCULAS/!!! em excesso. Hashtags relevantes. 1º quadro útil.

## 8. Quality gates (nota 0–5; abaixo de 4 em precisão, contexto, inteligibilidade ou payoff = NÃO publica)
Clareza do assunto · gancho · progressão · evidência · pagamento da promessa · narração · montagem · som · texto/acessibilidade · confiança. Bloqueadores: afirmação central sem suporte, data duvidosa, texto cortado, voz encoberta, promessa não respondida, quadro vazio no início, título mais forte que o conteúdo.
Pronto = responde a uma pergunta central; início combina com a conclusão; fatos com apoio; cada imagem tem propósito; narração natural; legendas revistas; arquivo reproduzido (contact sheet) e checado.

## 9. Aprender
Uma variável por lote (abertura visual vs verbal, contexto antes/depois da pista, duração). Registrar em diario.md: gancho usado, duração, formato de abertura. Comentários corrigindo fato = corrigir o processo, não o gancho.

## Relatório da rotina (resumo)
Episódio · pergunta central · gancho usado (1 linha) · notas da rubrica (menor nota e por quê) · fatos com fonte e incerteza · horário real e contas · pendências.

---
# Adendo (guia 2, 196 págs.): regras mais finas

## A. Roteiro como percurso de compreensão
- Unidade de trabalho = mudança de compreensão, não frase de efeito. Depois de cada trecho o público sabe algo novo, espera uma resposta específica ou entende por que importa. Fala que não faz isso = cortar.
- Camadas diferentes: TEMA ≠ TESE (frase julgável: verdadeira/falsa/parcial/incerta) ≠ PERGUNTA MOTRIZ ≠ PROMESSA ≠ PAYOFF ≠ LIMITE (o que NÃO cabe concluir). A promessa é MENOR que a evidência, nunca maior.
- Escreva o PAYOFF primeiro (1 frase) e só depois o gancho: o gancho nunca pode exigir uma explicação que o material não entrega.
- Teste promessa–payoff: o final responde à mesma pergunta que o início abriu? Termos "causa", "prova", "primeiro", "todos", "oficial" exageram a evidência?
- Resposta parcial cedo; cada micropergunta é respondida antes da próxima (pergunta aberta = dívida de atenção). Nada de "tem um detalhe" repetido: cada bloco muda a hipótese.
- Ficha por bloco: função · informação nova · evidência · relação lógica (acrescenta/explica/compara/contradiz/conclui) · saída · visual e tempo. Teste: "se eu remover este bloco, o que deixa de ser entendido?" Nada = remova.
- Fatos: necessário (sem ele a conclusão fica errada) / esclarecedor / lateral (descrição ou outra pauta) / não sustentado (investigar ou tirar).
- Conectivos ("por isso", "mas", "em vez de") explicitam lógica: não os corte. Frase curta com ideia completa > três fragmentos.
- EVIDÊNCIA ≠ COBERTURA: imagem de prédio não prova o que houve dentro. Marque no roteiro o que é prova e o que é ilustração.

## B. Escrever para ser ouvido uma vez
Nomeie quem fez o quê; verbos concretos; evite pronomes com referência distante ("ela", "isso"); repetir o nome é melhor que elipse elegante. Sigla só se voltar a ser usada (senão, nome por extenso). Ressalva junto da afirmação que ela qualifica, não no fim. Três passagens de revisão: fôlego, compreensão (ouvir sem o texto), naturalidade (trocar substantivo abstrato por ação; informação principal cedo). Não preencha todos os segundos com fala: gráfico/mecanismo que exige leitura = narração pausa.

## C. Estrutura por gênero
- Curiosidade explicativa: detalhe visível/pergunta concreta → resposta parcial → evidência/demonstração → mecanismo → função ou limite. Não invente "mistério" para função comum.
- Novidade: o que mudou, quem anunciou, quem é afetado → separar anúncio de disponibilidade e intenção de resultado → data de corte.
- Viral: alegação → pista observável → origem/versão completa → o que a verificação permite atribuir. Sem humilhar quem acreditou.
- Polêmica: atribuir cada posição; fato documental ≠ alegação; sem falsa equivalência; tom/trilha não pré-julgam culpa.
- Lista/ranking: critério declarado cedo; cada item acrescenta diferença; linha do tempo não insinua causa.
Reescritas: "o segredo que escondem" → observação + condição de prova; "mudou a vida de todo mundo" → "o anúncio descreve X; o alcance em Y não está indicado".

## D. Atenção e carga cognitiva (tela pequena)
Um assunto principal por tela; PRIORIDADE (primeiro olhar), AGRUPAMENTO (rótulo junto do elemento), SINCRONIA (imagem entra quando a fala a torna relevante). Gráfico: destaque só a série citada, rótulo colado nela. Marcação (seta/contorno) sai quando a fala muda de assunto. Voz, imagem e texto têm funções diferentes: não repetir tudo nos três canais. Legenda palavra-a-palavra + demonstração disputam atenção: texto decorativo fora. Corte só quando algo MUDA (lugar, escala, evidência, etapa, ponto de vista). Pausa tem tarefa (ler, localizar, comparar, antecipar); sem tarefa, reduza. Variação com propósito: reconhecer → inspecionar → entender → recompor.
Testes pré-publicação: primeira impressão (qual o assunto? o que espera descobrir?), sem som (tema e ordem reconhecíveis?), áudio sem imagem (a voz diz "aqui/isso" dependendo da tela? então nomeie), pausa em abertura/evidência/conclusão (o que chama o olhar primeiro: prova ou decoração?).

## E. Imagens: classifique e rotule
REGISTRO (captado no evento; não prova local/data/autoria sozinho) · ARQUIVO (contexto; identifique se puder parecer o evento) · DEMONSTRAÇÃO (mostra o princípio nas condições filmadas) · GRÁFICO/MAPA (dado ou esquema; seta ≠ causa) · RECONSTITUIÇÃO (rotular junto da imagem). Verbos de cobertura: MOSTRAR, PROVAR, EXPLICAR, COMPARAR, LOCALIZAR, PAUSAR. Documento ilegível = extraia o trecho; não dê zoom só para parecer prova. Comparação: mesma escala, recorte e condições. Gráfico: unidade, período, fonte, denominador; sem eixo truncado. Corte/transição não pode sugerir causa, simultaneidade ou reação inexistentes ("depois" ≠ "por causa de"). Cor: igual para os dois lados; nunca escurecer/esfriar para fabricar ameaça.
Movimento: entra porque passa a ser necessário, aponta alvo, fica o suficiente, sai quando o assunto muda. Sem flashes/pulsos de alto contraste. Zoom digital não cria detalhe.

## F. Som e voz sintética (Cadu)
- Voz à frente. Música com função (apoio, ponte, sinal de mudança, ausência deliberada); baixe/pause sob números, nomes e citações; ducking sem "bombear". Música com vocal ou muito densa nos médios compete com a fala: trocar ou abrir janela sem trilha. Sirene/batida de suspense sob alegação atribui urgência/culpa que não existe: não usar. Efeito sonoro só marca ação, transição ou dado; não diz ao público o que sentir. Tema delicado: trilha sóbria ou nenhuma.
- TTS: texto de leitura separado do texto de tela; números por extenso, siglas expandidas, sem parênteses/colchetes na fala; uma intenção curta por trecho ("curioso, sem alarme", "contexto neutro", "ênfase na data", "fecho seguro"); nunca intenções empilhadas ("natural, urgente, calmo, dramático"); em incerteza, pronuncie nítido "segundo", "ainda não confirmado". Ouça o render (não confie só na transcrição): nomes próprios e números errados = regerar o trecho. Voz sintética nunca é apresentada como gravação documental (por isso videoMadeWithAi:true no TikTok).
- Conferir: loudness medido (ffmpeg ebur128), sem clipping, inteligível em volume baixo e em mono.

## G. Publicação e aprendizado
Master limpo (sem marca d'água de outra rede). Título representa o vídeo; capa/primeiro quadro com ideia visual e poucas palavras. Hashtags relevantes. Descrição com contexto e fonte quando couber; data da apuração se o tema pode mudar. Vídeo antigo incorreto: correção rastreável (comentário/atualização), não apagar em silêncio. Registro por episódio (diario.md): gancho, promessa, duração, fontes, nota mais baixa do QA, resultado quando houver. Teste UMA variável por lote (abertura visual vs verbal; contexto antes vs depois da pista; duração) e só conclua com mais de um par de vídeos. Métricas são hipóteses, não causalidade: queda nos 1ºs segundos = tema/imagem/promessa; queda após contexto = mostrar cedo por que importa; queda antes da resposta = recompensa intermediária.

## H. Definição de pronto (gate final)
Responde a uma pergunta central; início combina com a conclusão; afirmações com apoio e atribuição; cada bloco acrescenta informação; cada imagem tem propósito e origem; narração natural e inteligível; legendas revistas; música/imagem/voz com uso permitido; corte não distorce pessoa nem fonte; título e capa precisos; arquivo realmente conferido (contact sheet + áudio); pendências registradas.

---
# Adendo 2 (guia 2, partes IV e V): falhas críticas, direitos, correção, métricas

## I. Falhas críticas (qualquer uma BLOQUEIA o episódio, mesmo com roteiro elegante)
1. Afirmar como fato algo que só tem comentário, rumor, repost ou fonte não aberta. "Um comentário afirma" ≠ "a empresa anunciou" ≠ "a regra está em vigor".
2. Contar várias páginas que repetem o MESMO comunicado como "fontes independentes". Cadeia de origem comum = 1 fonte. O comunicado prova o que ele declara (anúncio), não implantação geral.
3. Dizer que verificou/abriu/pesquisou o que não abriu. Estado honesto: "link fornecido, não acessado", "fonte não aberta".
4. Tema volátil (decisão, regra, anúncio) sem data de corte; tratar relato indireto como confirmação; reaproveitar roteiro antigo como se fosse o presente. Vídeo com data de corte: título, tela e legenda também carregam a data.
5. Citação recortada que apaga a ressalva ("com o critério provisório... não prova o resultado final"); chamar avaliação condicionada de "confissão". Citação = trecho com contexto ou paráfrase atribuída.
6. Montagem que fabrica relação: reação de outra ocasião como resposta, imagem de arquivo/genérica como registro do evento, corte que sugere causa. Rotular "imagem de arquivo/ilustrativa" ou trocar por gráfico/cartão próprio.
7. Erro de fonte compensado por roteiro bom, ou falta de autorização compensada por edição boa: não se compensa.
Regra de ouro quando faltar fonte: bloqueie a frase, diga exatamente o que falta e ofereça a versão atribuída ("Segundo o trecho fornecido...", "O anúncio descreve X; o alcance em Y não está indicado"). Rigoroso, mas nunca inerte: sempre indique o próximo passo.

## J. Direitos (música, voz, efeitos, imagens)
Licença = autorização com escopo (titular, obra, tipo de uso, destinos, território, prazo, atribuição, repostagem), não selo de "livre". Crédito em legenda NÃO substitui autorização. Música de dentro de um app não prova que o arquivo exportado pode ir a outra rede. Master limpo = toda faixa presente tem uso autorizado para todos os destinos; guardar stems para trocar a trilha sem refazer o corte. Licença incerta → trilha própria, faixa documentada ou silêncio. Trilhas desta casa são geradas por musica/biblioteca.py (próprias); b-roll só de acervo livre (Commons CC0/domínio público, NASA, Met) com creditos_broll.json; olhar a folha de conferência (rosto reconhecível e marca exigem autorização). Voz sintética (Cadu, CC0) nunca é passada por gravação real.

## K. Correção e atualização depois de publicar
Gatilhos de reabertura: fonte primária mudou, documento confiável altera afirmação central, erro de pronúncia/legenda que muda sentido, problema de licença. Comentário crítico sozinho não prova erro: localizar a alegação e revisar a fonte. Classificar: erro material (interromper distribuição, corrigir) · contexto faltante (qualificar no local mais visível) · atualização posterior (marcar e considerar continuação) · dúvida não confirmada (não virar retratação) · problema técnico/direitos (trocar a faixa em todas as publicações). Nunca apagar em silêncio: comentário fixado, descrição corrigida ou vídeo de atualização; guardar o original e a justificativa.

## L. Métricas e experimentos
Pergunta antes do painel. Registrar duração, origem do tráfego, data da leitura, versão. Mudou capa + música + gancho juntos = não dá para saber qual causou. Teste observacional (sem randomizar) não prova causalidade; distribuição diferente = inconclusivo. Decisão reversível: "repetir em outras pautas antes de mudar o padrão". Nunca testar afirmação verdadeira contra enganosa nem música acusatória "para ver se converte". Retenção alta + comentários com a mesma dúvida = retenção sem compreensão. Revisão semanal: ouvir os trechos de queda, ler comentários como amostra enviesada, atualizar o playbook só com evidência repetida.

## M. Diagnóstico rápido por sintoma
Abertura chama atenção mas ninguém entende o tema → nomear o objeto cedo / mostrar 3 s sem contexto (não: mais flashes). Abertura clara mas sem curiosidade → isolar detalhe ou consequência real (não: "você não vai acreditar"). Público espera outro assunto → alinhar capa, texto, música e imagem ao mesmo tema (não: trocar só o título). Contexto longo derruba antes da pergunta → manter só o antecedente que altera a resposta. Muitos cortes e baixa compreensão → reduzir mudanças simultâneas (não: acelerar). Plano longo parece parado → revelar detalhe ou mudar escala.
