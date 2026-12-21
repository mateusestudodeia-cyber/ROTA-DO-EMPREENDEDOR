"""Escreve os roteiros dos episódios 002–005 (temas escolhidos e checados na pesquisa de 18/12/2026)."""
import json
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent / 'episodios'

def emo(nome, texto, sub=None, fundo='mapa_borrado'):
    c = {'tipo': 'cartao', 'emoji': nome, 'texto': texto, 'fundo': fundo}
    if sub: c['sub'] = sub
    return c

def mapa(pais, cor, cam, rotulos=None, extra=None):
    c = {'tipo': 'mapa', 'cam': cam, 'destaques': [{'pais': pais, 'cor': cor, 'de': 0}]}
    if rotulos: c['rotulos'] = rotulos
    if extra: c.update(extra)
    return c

def beat(fala, cena, enfase=(), sfx='whoosh', titulo=None, broll=None):
    b = {'fala': fala, 'enfase': list(enfase), 'sfx': sfx, 'cena': cena}
    if titulo: b['titulo'] = titulo
    if broll: b['broll'] = broll
    return b

EPS = {}

EPS['002_russia_plutao'] = {
    'slug': '002_russia_plutao', 'titulo_youtube': 'Plutão é MAIOR que a Rússia? (sim, e ninguém te contou)',
    'voz': 'pm_alex', 'velocidade': 1.0, 'musica': 'misterio',
    'fontes': ['Área da Rússia ~17,1 milhões de km² e de Plutão ~17,6 milhões de km² (NASA/New Horizons; compilações verificadas em 18/12/2026)'],
    'beats': [
        beat('Plutão tem mais superfície que a Rússia. Sim, o planeta anão, o menor da lista, ganha do maior país do mundo.',
             emo('ringed_planet', 'PLUTÃO', '17,6 MI DE KM²'), enfase=['Plutão', 'Rússia'], sfx='impact', titulo='PLUTÃO > RÚSSIA?'),
        beat('Você aprendeu na escola que a Rússia é o país mais extenso do planeta. E é verdade, com quase dezessete milhões e cem mil quilômetros quadrados.',
             mapa('Russia', '#ff9f1c', [{'lon': 90, 'lat': 62, 'zoom': 1.1}, {'lon': 90, 'lat': 62, 'zoom': 1.35}],
                  rotulos=[{'txt': 'RÚSSIA · 17,1 MI KM²', 'lon': 60, 'lat': 62, 'cor': '#ff9f1c', 'de': 0.2}]), enfase=['Rússia', 'maior']),
        beat('Agora olha Plutão. Ele tem cerca de dezessete milhões e seiscentos mil quilômetros quadrados de superfície.',
             emo('ringed_planet', '17,6 MI', 'KM² DE PLUTÃO'), enfase=['Plutão'], sfx='subida_tensao'),
        beat('A diferença é de quase quinhentos e cinquenta mil quilômetros quadrados. Quase o tamanho do estado de Minas Gerais inteiro.',
             emo('straight_ruler', '+550 MIL', 'KM² A MAIS'), enfase=['quinhentos', 'Minas'], sfx='impact'),
        beat('Como isso é possível? Porque a Rússia é um pedaço de terra firme no nosso planeta, e Plutão é um mundo inteiro, coberto de gelo, sem nenhum oceano.',
             emo('snowflake', 'GELO', 'DO TAMANHO DA RÚSSIA', fundo='mapa_borrado'), enfase=['gelo', 'oceano'],
             broll={'fonte': 'nasa', 'q': 'Pluto New Horizons heart Tombaugh Regio', 'tipo': 'photo', 'pick': 3, 'de': 0, 'ate': 1, 'credito': 'NASA · New Horizons'}),
        beat('Em 2015, a sonda New Horizons passou perto dele e mandou fotos da superfície. Lá tem montanhas de gelo de água, planícies de nitrogênio congelado e um coração branco gigante.',
             emo('satellite', 'NEW HORIZONS', '2015', fundo='mapa_borrado'), enfase=['montanhas', 'coração'], sfx='whoosh'),
        beat('A Rússia também é grande demais para um fuso só. Ela tem onze fusos horários, e quando é meio-dia em Moscou, ainda é madrugada no extremo leste.',
             emo('globe_showing_americas', '11 FUSOS', 'HORÁRIOS NA RÚSSIA'), enfase=['onze', 'fuso'], sfx='tick'),
        beat('Por que ele não é mais planeta? Porque não limpou a vizinhança da própria órbita. Ele é um planeta anão, e isso não muda nada no tamanho dele.',
             emo('thinking_face', '?', 'PLANETA ANÃO'), enfase=['anão', 'quilômetro'], sfx='pop'),
        beat('E a Rússia, no mapa, parece imensa. Mas em área, ela perde para um corpo que quase ninguém visita.',
             mapa('Russia', '#ff9f1c', [{'lon': 100, 'lat': 62, 'zoom': 1.2}, {'lon': 110, 'lat': 60, 'zoom': 1.3}]), enfase=['Rússia', 'perde']),
        beat('Então, quando alguém disser que a Rússia é enorme, lembre: no espaço, a área depende de onde você olha.',
             emo('globe_showing_americas', 'DEPENDE', 'DE ONDE VOCÊ OLHA'), enfase=['enorme', 'olha'], sfx='impact', titulo='O GRANDE E O PEQUENO'),
        beat('Plutão é pequeno demais para ser planeta, mas grande demais para ser ignorado.',
             emo('sparkles', 'PLUTÃO', 'AINDA ESTÁ AÍ'), enfase=['grande', 'ignorado'], sfx='tick'),
    ],
}

EPS['003_buraco_mundo'] = {
    'slug': '003_buraco_mundo', 'titulo_youtube': 'Se você cavasse um buraco até o outro lado do mundo, o que acontecia?',
    'voz': 'pm_alex', 'velocidade': 1.0, 'musica': 'suspense',
    'fontes': ['Kola Superdeep Borehole: 12.262 m (Wikipedia; Scientific American)', 'Tempo de queda ~38 a 42 min conforme o modelo (cálculo idealizado de túnel através da Terra)',
               'Antípoda do Brasil: aproximadamente Filipinas (Pacífico, perto de 14° N, 128° E)'],
    'beats': [
        beat('Se você cavasse um buraco reto até o outro lado do mundo, o que acontecia? Essa pergunta tem uma resposta que ninguém espera.',
             emo('hole', 'BURACO', 'ATÉ O OUTRO LADO'), enfase=['buraco', 'outro', 'espera'], sfx='impact', titulo='ATÉ O OUTRO LADO'),
        beat('Primeiro, o problema prático. O buraco mais fundo já feito pelo homem fica na Península de Kola, no norte da Rússia, e tem doze quilômetros e duzentos e sessenta metros.',
             mapa('Russia', '#ff9f1c', [{'lon': 40, 'lat': 62, 'zoom': 1.4}, {'lon': 38, 'lat': 68, 'zoom': 2.2}],
                  rotulos=[{'txt': 'KOLA · 12,2 KM', 'lon': 33, 'lat': 68, 'cor': '#ff9f1c', 'de': 0.1}]), enfase=['doze', 'Rússia']),
        beat('A Terra tem doze mil e setecentos quilômetros de diâmetro. Ou seja, o recorde humano é menos de um milésimo do caminho até o centro.',
             emo('globe_showing_americas', '< 1/1000', 'DO CAMINHO', fundo='mapa_borrado'), enfase=['milésimo', 'centro'], sfx='subida_tensao'),
        beat('Então vamos imaginar um túnel perfeito, sem atrito, sem calor e sem ar. Você pula lá de cima e começa a cair.',
             emo('thinking_face', 'SEM ATRITO', 'SEM AR'), enfase=['perfeito', 'cair'], sfx='whoosh'),
        beat('Você ganha velocidade de sobra. Quando passa pelo centro, está a quase oito quilômetros por segundo, mais de vinte e oito mil por hora.',
             emo('rocket', '28 MIL', 'KM/H NO CENTRO'), enfase=['oito', 'vinte'], sfx='boom_grave', titulo='28 MIL KM/H'),
        beat('Aí começa a parte estranha. Você não para no centro, porque a velocidade te leva para o lado de lá, e você sobe quase até a mesma altura onde começou.',
             emo('sparkles', 'VAI E VEM', 'PARA SEMPRE', fundo='mapa_borrado'), enfase=['estranha', 'sobe'], sfx='whoosh_subida'),
        beat('Quanto tempo leva essa viagem? Entre trinta e oito e quarenta e dois minutos, dependendo do modelo de densidade da Terra.',
             emo('stopwatch', '42 MIN', 'NO MODELO IDEAL'), enfase=['quarenta', 'minutos'], sfx='tick', titulo='42 MINUTOS'),
        beat('Mas o centro não é um vazio. Tem ferro líquido em volta de um núcleo sólido, com temperatura perto de cinco mil graus.',
             emo('fire', '5.000 °C', 'NO NÚCLEO'), enfase=['ferro', 'cinco mil'], sfx='impact'),
        beat('Ou seja, na vida real você não chegaria nem perto do centro. Mas se fosse possível, o outro lado seria o ponto exato oposto de onde você saiu.',
             mapa('Brazil', '#2ee86f', [{'lon': -55, 'lat': -12, 'zoom': 1.3}, {'lon': -55, 'lat': -12, 'zoom': 1.5}],
                  rotulos=[{'txt': 'BRASIL', 'lon': -52, 'lat': -10, 'cor': '#2ee86f', 'de': 0}]), enfase=['oposto', 'Brasil']),
        beat('Se você cavasse no Brasil, sairia no Pacífico, perto das Filipinas. É o que os geógrafos chamam de antípoda.',
             mapa('Philippines', '#ff4d6d', [{'lon': 125, 'lat': 14, 'zoom': 1.8}, {'lon': 127, 'lat': 14, 'zoom': 2.1}],
                  rotulos=[{'txt': 'ANTÍPODA: FILIPINAS', 'lon': 122, 'lat': 16, 'cor': '#ff4d6d', 'de': 0.2}]), enfase=['Filipinas', 'antípoda'], sfx='impact'),
        beat('Então, da próxima vez que ouvir a pergunta do buraco, lembra: o outro lado do Brasil é o mar, perto das Filipinas.',
             emo('thinking_face', 'NÃO É A CHINA', 'PERGUNTA CERTA', fundo='mapa_borrado'), enfase=['China', 'Brasil'], sfx='pop', titulo='O OUTRO LADO'),
    ],
}

EPS['004_fossa_marianas'] = {
    'slug': '004_fossa_marianas', 'titulo_youtube': 'O Everest caberia DENTRO deste buraco no oceano',
    'voz': 'pm_alex', 'velocidade': 1.0, 'musica': 'tensa',
    'fontes': ['Challenger Deep, Fossa das Marianas: 10.935 m (NOAA/geografia)', 'Fundo do mar mapeado com padrões modernos: 27,3% (Seabed 2030/GEBCO, jun/2025; verificado em 18/12/2026)', 'Everest: 8.849 m', 'Peixe-caracol a 8.145 m: BBC News, 2017',
               'Saco plástico no fundo: BBC News, 2019', 'Pessoas no fundo do Challenger Deep: 27 até julho de 2022, lista mais citada; o total real é maior e não há contagem oficial (verificado em 18/12/2026)'],
    'beats': [
        beat('O monte mais alto do mundo caberia inteiro dentro de um buraco no oceano. E ainda sobraria água em cima dele.',
             emo('snow-capped_mountain', 'EVEREST', '8.849 M'), enfase=['alto', 'caberia', 'sobraria'], sfx='impact', titulo='DENTRO DO OCEANO'),
        beat('Esse buraco se chama Fossa das Marianas, no Oceano Pacífico. O ponto mais fundo dela, chamado Challenger Deep, tem dez mil novecentos e trinta e cinco metros.',
             emo('hole', '10.935 M', 'CHALLENGER DEEP'), enfase=['Marianas', 'dez mil'], sfx='subida_tensao', titulo='10.935 METROS'),
        beat('Coloque o Everest lá dentro e o topo dele ainda fica mais de dois mil metros abaixo da superfície do mar.',
             emo('straight_ruler', '+2.086 M', 'DE ÁGUA POR CIMA'), enfase=['dois mil', 'abaixo'], sfx='whoosh'),
        beat('Lá embaixo, a pressão é mais de mil vezes a da superfície. É como ter uma tonelada apertando cada centímetro quadrado do seu corpo.',
             emo('water_wave', '1.000 X', 'A PRESSÃO DA SUPERFÍCIE'), enfase=['mil vezes', 'tonelada'], sfx='impacto_seco', titulo='1 TONELADA POR CM²'),
        beat('Nenhum corpo humano aguenta essa pressão sozinho. Quem vai lá precisa de um submarino especial, com paredes muito grossas e uma esfera pequena, para não ser esmagado.',
             emo('warning', 'SEM SUBMARINO', 'VOCÊ É ESMAGADO'), enfase=['submarino', 'esmagado'], sfx='impact'),
        beat('Se você descesse a esse ponto de elevador, a pressão ia aumentando a cada metro. Cada dez metros de água acrescentam o peso de mais uma atmosfera, que é a pressão que você sente no nível do mar.',
             emo('straight_ruler', '10 M', '= +1 ATMOSFERA'), enfase=['pressão', 'atmosfera'], sfx='tick'),
        beat('Mesmo assim, gente já chegou lá. Até 2022, a lista mais citada contava vinte e sete pessoas no fundo do Challenger Deep, e esse número só cresce.',
             emo('stopwatch', '27', 'PESSOAS ATÉ 2022'), enfase=['vinte e sete', 'fundo'], sfx='tick'),
        beat('E tem vida lá. Um peixe-caracol, rosa e gelatinoso, foi filmado a oito mil cento e quarenta e cinco metros, recorde de profundidade para peixes.',
             emo('fish', 'PEIXE ROSA', '8.145 M'), enfase=['peixe', 'recorde'], sfx='pop', titulo='PEIXE A 8 KM'),
        beat('Num mergulho de 2019, a equipe encontrou um saco plástico no fundo. Lá embaixo, o lixo chegou antes da gente.',
             emo('wastebasket', 'PLÁSTICO', 'NO FUNDO DO MAR'), enfase=['plástico', 'lixo', 'antes'], sfx='impact'),
        beat('O mais assustador: quase três quartos do fundo do mar ainda não foram mapeados com os padrões atuais. Ou seja, a maior parte do oceano é quase desconhecida.',
             emo('satellite', 'PÉSSIMO MAPA', 'DO OCEANO', fundo='mapa_borrado'), enfase=['assustador', 'Marte'], sfx='subida_tensao'),
        beat('Então, da próxima vez que olhar o mar, lembra: debaixo dele tem um abismo que engoliria o Everest.',
             emo('exploding_head', 'AO CONTRÁRIO', 'DO EVEREST'), enfase=['abismo', 'contrário'], sfx='boom_grave', titulo='O MAR ESCONDE'),
    ],
}

EPS['005_sol_sumir'] = {
    'slug': '005_sol_sumir', 'titulo_youtube': 'Se o Sol sumisse agora, você demoraria 8 minutos pra notar',
    'voz': 'pm_alex', 'velocidade': 1.0, 'musica': 'suspense',
    'fontes': ['Luz do Sol até a Terra: 8 min 20 s (NASA)', 'Sol = 99,86% da massa do Sistema Solar (NASA)',
               'Planetas, luas, asteroides e cometas juntos: 0,14% da massa (NASA)'],
    'beats': [
        beat('Se o Sol sumisse agora, você só perceberia daqui a oito minutos e vinte segundos. A luz demora esse tempo para chegar até nós.',
             emo('sun', '8 MIN 20 S', 'PARA A LUZ CHEGAR'), enfase=['sumisse', 'oito', 'vinte'], sfx='impact', titulo='E SE O SOL SUMIR?',
             broll={'fonte': 'nasa', 'q': 'Solar Dynamics Observatory sun', 'tipo': 'video', 'pick': 7, 'de': 0.5, 'ate': 0.9, 'credito': 'NASA · SDO'}),
        beat('Durante esse tempo, nada muda no céu. A Terra continua girando, e a órbita continua exatamente igual, como se o Sol ainda estivesse ali.',
             emo('thinking_face', 'NADA MUDA', 'ATÉ AGORA'), enfase=['nada', 'exatamente'], sfx='tick'),
        beat('A Terra não cai em cima de ninguém. Ela segue pela inércia, o mesmo princípio que faz uma bola de boliche continuar rolando sem ninguém empurrar.',
             emo('globe_showing_americas', 'INÉRCIA', 'SEM EMPURRÃO'), enfase=['inércia', 'boliche'], sfx='whoosh'),
        beat('Depois disso, a Terra segue em linha reta, pela tangente da órbita. Sem o Sol, não há mais o que a segure na curva.',
             emo('rocket', 'LINHA RETA', 'PARA O ESPAÇO'), enfase=['linha reta', 'segure'], sfx='whoosh'),
        beat('As plantas são as primeiras a sentir. Sem luz, a fotossíntese para, e em poucas semanas a base da cadeia alimentar começa a desaparecer.',
             emo('seedling', 'PLANTAS', 'PARAM DE VEZ'), enfase=['primeiras', 'fotossíntese'], sfx='pop'),
        beat('O céu fica escuro, e a temperatura começa a cair rápido. Os oceanos guardam calor por um tempo, mas um dia vão congelar de cima a baixo.',
             emo('snowflake', 'ESCURO', 'E GELADO'), enfase=['escuro', 'congelar'], sfx='subida_tensao', titulo='O PLANETA ESFRIA'),
        beat('E nem a Lua ajudaria. Ela não tem luz própria, só reflete a luz do Sol. Sem o Sol, ela também ficaria escura, e a noite seria completa.',
             emo('crescent_moon', 'LUA', 'TAMBÉM APAGA'), enfase=['Lua', 'completa'], sfx='pop'),
        beat('Por que o Sol manda tanto? Porque ele concentra quase toda a massa do Sistema Solar: noventa e nove vírgula oitenta e seis por cento.',
             emo('sun', '99,86%', 'DA MASSA DO SISTEMA'), enfase=['noventa e nove', 'massa'], sfx='impact', titulo='99,86%'),
        beat('Os planetas, as luas, os asteroides e os cometas, somados, ficam com apenas zero vírgula catorze por cento.',
             emo('ringed_planet', '0,14%', 'O RESTO DE TUDO'), enfase=['zero', 'catorze'], sfx='pop'),
        beat('Isso quer dizer que o Sol não é só uma estrela no meio do caminho. Ele é quase tudo o que gira ao redor dele.',
             emo('globe_showing_americas', 'QUASE TUDO', 'GIRA EM TORNO DELE'), enfase=['quase tudo', 'gira'], sfx='whoosh'),
        beat('E no fim, a Terra só deixa de sentir o Sol depois de oito minutos. Mas a parte mais estranha é que, até lá, ela ainda acha que está tudo bem.',
             emo('exploding_head', 'NINGUÉM', 'PERCEBE ATÉ LÁ'), enfase=['estranha', 'bem'], sfx='boom_grave', titulo='ATÉ LÁ, TUDO BEM'),
    ],
}

EPS['006_olympus_mons'] = {
    'slug': '006_olympus_mons', 'titulo_youtube': 'A montanha de Marte que faz o Everest parecer uma colina',
    'voz': 'cadu', 'velocidade': 1.0, 'musica': 'suspense',
    'fontes': ['Olympus Mons: 21,9 km de altura, ~2,5x o Everest (ESA); Everest 8.849 m (China/Nepal, 2020)',
               'Base ~600 km, inclinação média ~5°, caldeira ~80x60 km, lavas de 2 a 25 milhões de anos (compilações verificadas em 18/12/2026)',
               'Sem placas tectônicas e gravidade de 38% da terrestre explicam o tamanho (Space.com e compilações)'],
    'beats': [
        beat('Em Marte existe um vulcão que faz o Everest parecer uma colina. Ele se chama Olympus Mons e é duas vezes e meia mais alto que a montanha mais alta da Terra.',
             emo('volcano', 'OLYMPUS MONS', '2,5x O EVEREST'), enfase=['Marte', 'duas vezes e meia'], sfx='impact', titulo='O VULCÃO GIGANTE'),
        beat('O Everest tem oito mil oitocentos e quarenta e nove metros acima do nível do mar, o ponto mais alto da Terra.',
             emo('mountain', '8.849 M', 'O EVEREST'), enfase=['oito mil', 'mais alto'], sfx='tick'),
        beat('Olympus Mons chega a vinte e um vírgula nove quilômetros, segundo a Agência Espacial Europeia.',
             emo('volcano', '21,9 KM', 'DE ALTURA'), enfase=['vinte e um', 'quilômetros'], sfx='subida_tensao'),
        beat('Mas a altura é só metade da história. A base tem cerca de seiscentos quilômetros de largura, uma área comparada à do estado americano do Arizona.',
             emo('globe_showing_americas', '600 KM', 'DE LARGURA'), enfase=['seiscentos', 'Arizona'], sfx='whoosh'),
        beat('E a subida é suave. A inclinação média das encostas é de uns cinco graus, parecida com uma ladeira longa. Por isso ele parece espalhado, e não pontudo.',
             emo('straight_ruler', '5°', 'INCLINAÇÃO MÉDIA'), enfase=['suave', 'cinco graus'], sfx='pop'),
        beat('Ele é um vulcão em escudo. Foi construído por lava fluida que escorreu e foi se empilhando, camada sobre camada, durante bilhões de anos.',
             emo('fire', 'LAVA', 'EM CAMADAS'), enfase=['escudo', 'bilhões'], sfx='whoosh', titulo='BILHÕES DE ANOS'),
        beat('Em volta da base, há um paredão de vários quilômetros de altura. Em alguns trechos, as medidas se aproximam de oito quilômetros, quase a altura do Everest.',
             emo('mountain', '~8 KM', 'DE PAREDÃO'), enfase=['paredão', 'oito'], sfx='impact',
             broll={'fonte': 'nasa', 'q': 'Olympus Mons Mars', 'tipo': 'photo', 'pick': 10, 'de': 0, 'ate': 1, 'credito': 'NASA · Mars'}),
        beat('Por que ele ficou tão grande? Primeiro, Marte não tem placas tectônicas em movimento. O vulcão ficou sobre o mesmo ponto quente, recebendo lava durante bilhões de anos.',
             emo('thinking_face', '?', 'SEM PLACAS'), enfase=['tão grande', 'mesmo ponto'], sfx='tick'),
        beat('Segundo, a gravidade de Marte é só trinta e oito por cento da nossa. Uma montanha desse tamanho seria esmagada pelo próprio peso aqui na Terra.',
             emo('globe_showing_americas', '38%', 'DA GRAVIDADE'), enfase=['trinta e oito', 'esmagada'], sfx='boom_grave', titulo='38% DA GRAVIDADE'),
        beat('As lavas mais jovens têm entre dois e vinte e cinco milhões de anos. Para um planeta, é recente, então ele talvez não esteja morto, só adormecido.',
             emo('sparkles', 'ADORMECIDO', 'NÃO EXTINTO'), enfase=['recente', 'adormecido'], sfx='subida_tensao'),
        beat('Então, da próxima vez que alguém disser que o Everest é gigante, lembre: no Sistema Solar, ele não passa de um degrau.',
             emo('exploding_head', 'UM DEGRAU', 'NO SISTEMA SOLAR'), enfase=['gigante', 'degrau'], sfx='impact', titulo='SÓ UM DEGRAU'),
    ],
}

EPS['007_atmosfera_cabeca'] = {
    'slug': '007_atmosfera_cabeca', 'titulo_youtube': 'Quanto pesa o ar em cima da sua cabeça? (você nunca sentiu)',
    'voz': 'pm_alex', 'velocidade': 1.0, 'musica': 'tensa',
    'fontes': ['Pressão ao nível do mar 101.325 Pa = 101.325 N/m² (≈10,3 t por m²) (padrão ISO/atmosfera padrão; compilações verificadas em 19/12/2026)',
               'Massa total da atmosfera ≈ 5,15 × 10^18 kg (NCAR, citado pela NASA e compilações verificadas em 19/12/2026)',
               'Superfície corporal de adulto ≈ 1,7 m² (valor médio usual; cálculo: 1,7 × 10,3 t ≈ 17 t)'],
    'beats': [
        beat('Agora mesmo, existe um peso em cima da sua cabeça que você nunca sentiu. É o ar. E ele pesa muito mais do que parece.',
             emo('thinking_face', '?', 'O PESO DO AR'), enfase=['peso', 'muito mais'], sfx='impact', titulo='O PESO DO AR'),
        beat('O ar tem massa. Toda a coluna de ar, do chão até o limite da atmosfera, empurra para baixo tudo o que está embaixo dela. Ela é tão real quanto qualquer objeto sólido, mesmo que você não a enxergue.',
             emo('globe_showing_americas', 'AR TEM MASSA', 'DE VERDADE'), enfase=['massa', 'tão real'], sfx='whoosh'),
        beat('Ao nível do mar, cada metro quadrado de superfície aguenta cerca de dez toneladas de ar. É como um caminhão carregado apoiado em um quadrado de um metro.',
             emo('straight_ruler', '10 T', 'POR M²'), enfase=['dez toneladas', 'caminhão'], sfx='boom_grave', titulo='10 TONELADAS'),
        beat('E o seu corpo? Um adulto tem cerca de um metro e setenta quadrados de pele. Multiplique, e o ar empurra você com algo perto de dezessete toneladas. Você não sente nada disso, porque é um peso que nunca para de existir.',
             emo('exploding_head', '17 T', 'NO SEU CORPO'), enfase=['um metro e setenta', 'dezessete toneladas'], sfx='impact', titulo='17 TONELADAS'),
        beat('Por que você não é esmagado? Porque o seu corpo tem pressão interna que equilibra a de fora. Os dois empurrões se anulam, e por isso você anda, respira e fica de pé sem esforço.',
             emo('sparkles', 'EQUILÍBRIO', 'DENTRO E FORA'), enfase=['pressão interna', 'se anulam'], sfx='pop'),
        beat('E a atmosfera inteira? Ela tem uma massa de cerca de cinco quatrilhões de toneladas. A maior parte fica nos primeiros dez quilômetros acima de você.',
             emo('globe_showing_americas', '5 QUATRILHÕES', 'DE TONELADAS'), enfase=['cinco quatrilhões', 'dez quilômetros'], sfx='subida_tensao', titulo='A ATMOSFERA INTEIRA'),
        beat('Quanto mais alto você sobe, menos ar sobra em cima de você. A pressão cai pela metade a cada cinco quilômetros e meio, aproximadamente. É por isso que o ar rarefeito deixa quem escala montanha sem fôlego.',
             emo('mountain', '5,5 KM', 'PARA CAIR À METADE'), enfase=['menos ar', 'metade'], sfx='tick'),
        beat('Então, da próxima vez que sentir o vento no rosto, lembre: você vive debaixo de um oceano de ar. Ele parece leve, mas não é. Cada passo que você dá acontece debaixo dessa carga, o tempo todo.',
             emo('exploding_head', 'OCEANO DE AR', 'SOBRE VOCÊ'), enfase=['oceano de ar', 'não é'], sfx='impact', titulo='UM OCEANO SOBRE VOCÊ'),
    ],
}

EPS['008_planetas_sol'] = {
    'slug': '008_planetas_sol', 'titulo_youtube': 'Quantos planetas cabem dentro do Sol? A resposta assusta',
    'voz': 'cadu', 'velocidade': 1.0, 'musica': 'tensa',
    'fontes': ['Sol: diâmetro 1.391.000 km, ~109 Terras de largura; volume ~1.304.000 Terras (NASA, Sun Fact Sheet; NASA, Earth Fact Sheet) — verificado em 20/12/2026',
               'Júpiter: volume ~1.321 vezes o da Terra (NASA, Planetary Fact Sheet); maior planeta do Sistema Solar (NASA)',
               'Volume cresce com o cubo do raio (cálculo). Obs.: simulações de esferas empacotadas dão ~932.884 Terras; o roteiro usa o cálculo por volume, sem empacotamento'],
    'beats': [
        beat('Quantos planetas cabem dentro do Sol? A resposta parece erro de conta: mais de um milhão de Terras.',
             emo('fire', '1,3 MILHÃO', 'DE TERRAS'), enfase=['mais de um milhão'], sfx='impact', titulo='QUANTAS TERRAS?',
             broll={'fonte': 'nasa', 'q': 'Sun', 'tipo': 'photo', 'pick': 0, 'de': 0.0, 'ate': 0.6, 'credito': 'NASA · Sun'}),
        beat('Vamos por partes. Se você alinhar Terras lado a lado, cruzando o Sol de uma borda a outra, cabem cerca de cento e nove.',
             emo('straight_ruler', '109', 'EM LINHA'), enfase=['cento e nove'], sfx='whoosh'),
        beat('Mas a largura engana. Pelo volume, que é todo o espaço dentro dele, o Sol comporta cerca de um milhão e trezentas mil Terras.',
             emo('globe_showing_americas', '1,3 MI', 'POR VOLUME'), enfase=['volume', 'um milhão e trezentas mil'], sfx='boom_grave', titulo='PELO VOLUME'),
        beat('Por que a diferença é tão grande? O volume cresce no cubo do tamanho. Uma bola com o dobro do raio não tem o dobro de espaço: tem oito vezes mais.',
             emo('exploding_head', '× 8', 'DOBRO DO RAIO'), enfase=['cubo', 'oito vezes'], sfx='tick'),
        beat('O Sol tem cerca de um milhão e trezentos e noventa mil quilômetros de diâmetro. A Terra tem pouco mais de doze mil quilômetros.',
             emo('straight_ruler', '1,39 MI KM', 'DE DIÂMETRO'), enfase=['um milhão', 'doze mil'], sfx='pop'),
        beat('Agora Júpiter, o maior planeta do Sistema Solar. Por volume, cabem mil trezentas e vinte e uma Terras dentro dele.',
             emo('globe_showing_americas', '1.321', 'TERRAS'), enfase=['maior planeta', 'mil trezentas'], sfx='subida_tensao', titulo='O GIGANTE JÚPITER',
             broll={'fonte': 'nasa', 'q': 'Jupiter planet', 'tipo': 'photo', 'pick': 0, 'de': 0.0, 'ate': 0.6, 'credito': 'NASA · Jupiter'}),
        beat('Ou seja: o Sol é quase mil vezes maior que Júpiter, e Júpiter já é mais de mil vezes a Terra. Uma escada de tamanhos que não termina fácil de imaginar.',
             emo('fire', '~1.000X', 'JÚPITER'), enfase=['quase mil vezes', 'mais de mil vezes'], sfx='impact'),
        beat('Por que ele parece um disco pequenininho no céu? Porque está a cerca de cento e cinquenta milhões de quilômetros. De perto, é um recipiente de mais de um milhão de mundos do tamanho do seu.',
             emo('sparkles', 'PEQUENO?', 'NÃO É'), enfase=['cento e cinquenta milhões', 'um milhão'], sfx='whoosh', titulo='DE LONGE ENGANA',
             broll={'fonte': 'nasa', 'q': 'Sun corona', 'tipo': 'photo', 'pick': 0, 'de': 0.0, 'ate': 0.6, 'credito': 'NASA · Sun'}),
        beat('Esses números vêm de tabelas oficiais da NASA, publicadas para cada planeta do Sistema Solar. A conta é a mesma para todos eles: basta comparar o volume, e não a largura que aparece numa foto.',
             emo('thinking_face', 'TABELA', 'OFICIAL'), enfase=['NASA', 'mesma'], sfx='tick'),
        beat('Então, da próxima vez que alguém disser que a Terra é enorme, lembre: ela caberia mais de um milhão de vezes dentro de uma única estrela.',
             emo('exploding_head', 'UMA ESTRELA', 'CABE 1 MI'), enfase=['mais de um milhão', 'única estrela'], sfx='impact', titulo='UMA ESTRELA'),
    ],
}

EPS['009_aviao_rota_curva'] = {
    'slug': '009_aviao_rota_curva', 'titulo_youtube': 'Por que o avião faz uma curva estranha no mapa?',
    'voz': 'cadu', 'velocidade': 1.0, 'musica': 'tensa',
    'fontes': ['Grande círculo = caminho mais curto entre dois pontos de uma esfera (MathWords; The Aviation Hub; GlobeAir), verificado em 20/12/2026',
               'Projeção de Mercator estica regiões perto dos polos, por isso rotas que cruzam o Pacífico parecem curvas (Coordinately; explicações de navegação)',
               'Voos entre EUA e Ásia passam com frequência pelo Alasca (ScienceTimes); companhias partem do grande círculo e ajustam por vento e espaço aéreo (The Aviation Hub)'],
    'beats': [
        beat('Olhe um mapa-múndi e um voo de Los Angeles para Tóquio parece fazer um desvio enorme pelo Alasca. Será que o piloto se perdeu?',
             emo('thinking_face', 'DESVIO?', 'SERÁ?'), enfase=['desvio enorme', 'perdeu'], sfx='impact', titulo='O DESVIO ESTRANHO'),
        beat('Não. O desvio é do mapa, não do avião. A Terra é redonda, e o caminho mais curto entre dois pontos sobre uma esfera se chama grande círculo.',
             emo('globe_showing_americas', 'GRANDE', 'CÍRCULO'), enfase=['caminho mais curto', 'grande círculo'], sfx='whoosh', titulo='O MAPA ENGANA'),
        beat('Imagine esticar um barbante entre duas cidades num globo. Ele fica colado na superfície e forma exatamente esse caminho curvo.',
             emo('straight_ruler', 'BARBANTE', 'NO GLOBO'), enfase=['barbante', 'colado'], sfx='tick'),
        beat('O problema é o mapa. Quase todo mapa-múndi é uma projeção plana, e a mais famosa, a de Mercator, estica as regiões perto dos polos.',
             emo('globe_showing_americas', 'MAPA', 'PLANO'), enfase=['projeção plana', 'Mercator'], sfx='boom_grave'),
        beat('Então o caminho mais curto sobre a esfera vira uma curva na folha de papel. Ele parece um desvio, mas não é.',
             emo('sparkles', 'CURVA', 'NA FOLHA'), enfase=['curva na folha', 'não é'], sfx='pop'),
        beat('Quanto mais perto dos polos, maior é esse esticamento. Por isso, trajetos no norte parecem ainda mais curvos.',
             emo('mountain', 'POLOS', 'ESTICAM'), enfase=['polos', 'mais curvos'], sfx='tick'),
        beat('Pela rota mais curta sobre o globo, o voo de Los Angeles para Tóquio passa perto do Alasca.',
             emo('globe_showing_americas', 'ALASCA', 'NO CAMINHO'), enfase=['Alasca'], sfx='impact', titulo='PELO ALASCA'),
        beat('Por isso, voos entre os Estados Unidos e a Ásia passam com frequência por essa região do planeta.',
             emo('straight_ruler', 'EUA → ÁSIA', 'FREQUENTE'), enfase=['passam com frequência'], sfx='whoosh'),
        beat('E a sua intuição erra justamente aqui: a linha reta no mapa engana. Sobre o globo, ela pode ser bem mais longa do que o arco.',
             emo('thinking_face', 'LINHA RETA', 'ENGANA'), enfase=['engana', 'bem mais longa'], sfx='tick'),
        beat('No seu mapa, esse trajeto parece um arco enorme para cima. Mas ele é o caminho de menor distância para cruzar o Pacífico.',
             emo('exploding_head', 'MENOR', 'DISTÂNCIA'), enfase=['arco enorme', 'menor distância'], sfx='subida_tensao', titulo='O CAMINHO MAIS CURTO',
             broll={'fonte': 'commons', 'q': 'great circle route map', 'tipo': 'photo', 'pick': 0, 'de': 0.0, 'ate': 1.0, 'credito': 'Wikimedia Commons · great circle'}),
        beat('Na prática, as companhias de aviação começam o planejamento por esse arco. Depois ajustam a rota por causa de vento, clima e espaço aéreo.',
             emo('straight_ruler', 'ARCO', 'DE PARTIDA'), enfase=['arco', 'ajustam'], sfx='pop'),
        beat('Então, da próxima vez que o avião parecer fazer uma curva estranha no mapa, lembre: a Terra é redonda, e o mapa é que esconde o caminho mais curto.',
             emo('exploding_head', 'MAPA', 'ESCONDE'), enfase=['a Terra é redonda', 'esconde'], sfx='impact', titulo='A TERRA É REDONDA'),
    ],
}

EPS['010_luz_sol_lua'] = {
    'slug': '010_luz_sol_lua', 'titulo_youtube': 'Você vê o Sol de mais de 8 minutos atrás',
    'voz': 'cadu', 'velocidade': 1.0, 'musica': 'misterio',
    'fontes': ['Luz do Sol até a Terra: cerca de 8 min 20 s (NASA, distância média de 1 UA = 149,6 milhões de km; c = 299.792 km/s)',
               'Distância média Terra-Lua 384.400 km; luz leva cerca de 1,28 s (NASA Moon Fact Sheet)',
               'Consequência: o Sol visto hoje é o de cerca de 8 minutos atrás (cálculo a partir das duas medidas acima)'],
    'beats': [
        beat('Pensa no Sol agora. Você não está vendo o Sol de agora. A luz que chega aos seus olhos saiu dele há mais de oito minutos.',
             emo('sun_with_face', 'SOL', 'AGORA?'), enfase=['não está vendo', 'oito minutos'], sfx='impact', titulo='O SOL DE AGORA?'),
        beat('Isso acontece porque a luz é rápida, mas não é instantânea. Ela viaja a cerca de trezentos mil quilômetros por segundo, a maior velocidade que existe.',
             emo('high_voltage', '300 MIL', 'KM POR SEGUNDO'), enfase=['rápida', 'trezentos mil'], sfx='whoosh'),
        beat('Só que o Sol fica a cerca de cento e cinquenta milhões de quilômetros da Terra. Quando você divide essa distância pela velocidade da luz, o resultado é quase quinhentos segundos.',
             emo('straight_ruler', '150 MI KM', 'ATÉ A TERRA'), enfase=['cento e cinquenta milhões', 'quinhentos segundos'], sfx='tick'),
        beat('Quinhentos segundos são oito minutos e vinte segundos. Esse é o tempo médio que a luz do Sol leva para chegar até nós.',
             emo('stopwatch', '8 MIN 20 S', 'MÉDIA'), enfase=['oito minutos', 'vinte segundos'], sfx='impact'),
        beat('E a Lua? Ela está bem mais perto, a cerca de quatrocentos mil quilômetros. A luz dela leva pouco mais de um segundo para chegar.',
             emo('crescent_moon', '1,28 S', 'DA LUA À TERRA'), enfase=['bem mais perto', 'um segundo'], sfx='subida_tensao', titulo='E A LUA?'),
        beat('Então, quando você olha para a Lua, vê como ela era há pouco mais de um segundo. Quando olha para o Sol, vê como ele era há oito minutos.',
             emo('thinking_face', 'ANTES', 'DE VER'), enfase=['era há pouco mais de um segundo', 'oito minutos'], sfx='tick'),
        beat('Esse atraso tem uma consequência. Se algo mudasse no Sol agora, você só perceberia oito minutos depois, porque a notícia também viaja na velocidade da luz.',
             emo('sparkles', 'SÓ 8 MIN', 'DEPOIS'), enfase=['só perceberia', 'oito minutos depois'], sfx='whoosh'),
        beat('Por isso, cada vez que você olha para o céu, está olhando para um passado diferente. Para o Sol, o passado tem oito minutos.',
             emo('globe_showing_americas', 'PASSADO', 'DIFERENTE'), enfase=['passado diferente', 'oito minutos'], sfx='impact', titulo='O CÉU É UM PASSADO'),
        beat('E os números podem parecer pequenos, mas fazem diferença. Eles mostram que a luz é rápida, mas o espaço é muito maior do que a nossa intuição diz.',
             emo('straight_ruler', 'ESPAÇO', 'ENORME'), enfase=['rápida', 'muito maior'], sfx='pop'),
        beat('Então, da próxima vez que olhar para o Sol, lembre: a luz que você vê saiu dele há mais de oito minutos. Qual desses números você não esperava?',
             emo('exploding_head', '8 MIN 20 S', 'DE VIAGEM'), enfase=['mais de oito minutos', 'não esperava'], sfx='impact', titulo='A LUZ TEM IDADE'),
    ],
}

EPS['011_volta_terra_luz'] = {
    'slug': '011_volta_terra_luz', 'titulo_youtube': 'Quanto tempo a luz leva para dar a volta na Terra?',
    'voz': 'cadu', 'velocidade': 1.0, 'musica': 'misterio',
    'fontes': ['Circunferência do equador: cerca de 40.075 km (NASA, Earth Fact Sheet: raio equatorial 6.378,137 km; Space.com citando NASA)',
               'Velocidade da luz no vácuo: exatamente 299.792.458 m/s, por definição do metro desde 1983 (BIPM, SI Brochure, 9ª ed., 2019; NIST)',
               'Conta: 40.075 km / 299.792 km/s = 0,134 s (cálculo a partir das duas fontes acima; no vácuo, caminho ideal pelo equador)',
               'Lua: luz leva cerca de 1,28 s até a Terra (NASA, Moon Fact Sheet; mesma fonte do episódio 010)'],
    'beats': [
        beat('Se a luz pudesse dar a volta na Terra sem parar, quanto tempo levaria? Não é um minuto. Nem um segundo.',
             emo('globe_showing_americas', 'UMA VOLTA', 'QUANTO TEMPO?'), enfase=['sem parar', 'Nem um segundo'], sfx='impact', titulo='QUANTO TEMPO?'),
        beat('O equador da Terra mede cerca de quarenta mil quilômetros. É o caminho mais longo em volta do planeta, e a conta começa aqui.',
             emo('straight_ruler', '40 MIL KM', 'EM VOLTA DO EQUADOR'), enfase=['quarenta mil quilômetros'], sfx='tick'),
        beat('A velocidade da luz no vácuo é fixada por definição: trezentos mil quilômetros por segundo, arredondando. Isso vem de 1983.',
             emo('high_voltage', '300 MIL', 'KM POR SEGUNDO'), enfase=['trezentos mil quilômetros', '1983'], sfx='whoosh', titulo='O LIMITE DA LUZ'),
        beat('A regra é a mesma de um carro na estrada: distância dividida pela velocidade dá o tempo. Só que aqui a velocidade é a da luz.',
             emo('thinking_face', 'DISTÂNCIA', 'DIVIDIDA POR VELOCIDADE'), enfase=['distância dividida pela velocidade'], sfx='tick'),
        beat('Agora a conta é simples: quarenta mil quilômetros divididos por trezentos mil quilômetros por segundo.',
             emo('abacus', '40 MIL ÷ 300 MIL', 'A CONTA'), enfase=['divididos por'], sfx='tick'),
        beat('Para comparar, a luz da Lua chega até nós em um segundo e pouco: um vírgula vinte e oito segundo. Uma volta inteira na Terra leva cerca de um décimo desse tempo.',
             emo('crescent_moon', '1,28 S', 'LUA ATÉ NÓS'), enfase=['um décimo desse tempo'], sfx='whoosh'),
        beat('O resultado é zero vírgula treze segundo. Um pouco mais de um oitavo de segundo.',
             emo('stopwatch', '0,13 S', 'UMA VOLTA'), enfase=['zero vírgula treze', 'um oitavo de segundo'], sfx='impact', titulo='0,13 SEGUNDO'),
        beat('Esse tempo vale no vácuo, em linha reta e pelo equador. Em cabos de fibra óptica a luz é mais lenta, e nenhum sinal real segue um círculo perfeito. Então o número é o melhor caso possível, nunca o tempo de um sinal de verdade.',
             emo('warning', 'VÁCUO', 'CAMINHO IDEAL'), enfase=['no vácuo', 'mais lenta'], sfx='subida_tensao', titulo='A CONDIÇÃO'),
        beat('Ou seja, a Terra mede em tempo de luz: o que parece instantâneo tem um tempo. Ele só é curto demais para os nossos olhos perceberem. Mesmo assim, é um tempo medido, não um palpite.',
             emo('eyes', 'INSTANTÂNEO?', 'NÃO É'), enfase=['tem um tempo', 'curto demais'], sfx='pop'),
        beat('Então a resposta da pergunta do começo é esta: a luz daria uma volta na Terra em zero vírgula treze segundo, no caminho ideal. Você teria chutado mais ou menos que isso? Escreva seu chute nos comentários.',
             emo('exploding_head', '0,13 S', 'A RESPOSTA'), enfase=['zero vírgula treze segundo', 'mais ou menos'], sfx='impact', titulo='A RESPOSTA'),
    ],
}

EPS['012_cerebro_cachalote'] = {
    'slug': '012_cerebro_cachalote', 'titulo_youtube': 'O cérebro do cachalote é quantas vezes o seu?',
    'voz': 'cadu', 'velocidade': 1.0, 'musica': 'leve_lenta',
    'fontes': ['Cérebro de cachalote: cerca de 9 kg, "seis vezes" o humano (Guinness World Records, recorde de peso de cérebro; registro de 2002)',
               'Cérebro humano adulto: cerca de 1,3 kg; homens ~1.370 g, mulheres ~1.200 g (Wikipédia, verbete Brain size; Britannica, dados de 1994)',
               'Índice de encefalização: cachalote ~0,58, humano ~7,4 (Biology Insights; estimativa de fonte secundária, dito como estimativa)'],
    'beats': [
        beat('O maior cérebro de qualquer animal vivo não é o humano. Ele pertence ao cachalote. Quantas vezes ele é mais pesado que o seu?',
             emo('whale', 'CACHALOTE', 'MAIOR CÉREBRO'), enfase=['cachalote', 'maior'], sfx='impact', titulo='O MAIOR CÉREBRO'),
        beat('O recorde está no Guinness World Records. Um cérebro de cachalote pesa cerca de nove quilos.',
             emo('whale', '9 KG', 'DE CÉREBRO'), enfase=['nove quilos'], sfx='subida_tensao'),
        beat('E o seu? Segundo a Wikipédia, um adulto tem, em média, cerca de um quilo e trezentos gramas de cérebro.',
             emo('brain', '1,3 KG', 'EM MÉDIA'), enfase=['um quilo e trezentos'], sfx='tick'),
        beat('Então a resposta curta é esta: o cérebro do cachalote é cerca de seis vezes mais pesado que o seu. O próprio Guinness faz essa mesma comparação.',
             emo('exploding_head', '6 X', 'MAIS PESADO'), enfase=['seis vezes', 'mais pesado'], sfx='impact', titulo='SEIS VEZES'),
        beat('Esse peso é de um animal de corpo enorme, muito maior que o seu.',
             emo('whale', 'CORPO', 'ENORME'), enfase=['nove quilos', 'enorme'], sfx='whoosh'),
        beat('Só que peso absoluto não mede o quanto um animal é esperto. Para isso, cientistas comparam o cérebro com o tamanho do corpo.',
             emo('thinking_face', 'PROPORÇÃO', 'DO CORPO'), enfase=['não mede', 'tamanho do corpo'], sfx='pop'),
        beat('Nessa conta, o cachalote fica perto de zero vírgula cinquenta e oito. O ser humano fica perto de sete. Essa é uma estimativa, não uma medida exata.',
             emo('abacus', '0,58 X 7,4', 'ESTIMATIVA'), enfase=['zero vírgula cinquenta e oito', 'sete'], sfx='subida_tensao', titulo='A PROPORÇÃO'),
        beat('Por isso, o cérebro maior não garante o animal mais esperto. E não há teste de inteligência confiável com cachalotes, então ninguém pode ranquear os dois.',
             emo('warning', 'MAIOR NÃO', 'É MAIS ESPERTO'), enfase=['não garante', 'ranquear'], sfx='tick', titulo='MAIOR NÃO É MAIS ESPERTO'),
        beat('Então a resposta é: cerca de seis vezes mais pesado que o seu. Mas, medido pelo corpo, o cérebro dele é relativamente pequeno. Ou seja, a comparação depende da conta que você faz.',
             emo('brain', '6 X', 'EM PESO'), enfase=['seis vezes', 'relativamente pequeno'], sfx='impact'),
        beat('E agora a pergunta para você: antes de ouvir o número, achava que a diferença era de quantas vezes? Escreva seu chute nos comentários.',
             emo('thinking_face', 'SEU CHUTE?', 'NOS COMENTÁRIOS'), enfase=['quantas vezes', 'comentários'], sfx='pop', titulo='SEU CHUTE'),
    ],
}

EPS['013_jupiter_terras'] = {
    'slug': '013_jupiter_terras', 'titulo_youtube': 'Quantas Terras cabem em Júpiter? E quantas ele pesa?',
    'voz': 'cadu', 'velocidade': 1.0, 'musica': 'leve',
    'fontes': ['Júpiter: volume de 1.321 Terras (razão 1.321,33) e massa de 318 Terras (razão 317,83); densidade 1.326 kg/m³ contra 5.515 kg/m³ da Terra (NASA, Jupiter Fact Sheet, cópia educativa em radiojove.gsfc.nasa.gov; consultada em 21/12/2026)',
               'Razão de volume calculada pelo raio médio volumétrico (69.911 km contra 6.371 km); a forma achatada faz a conta ser aproximada (mesma fonte)',
               'Júpiter feito sobretudo de hidrogênio e hélio (compilações de astronomia que citam dados de composição; dito sem número exato)'],
    'beats': [
        beat('Quantas Terras cabem dentro de Júpiter? A resposta passa de mil. E quantas Terras ele pesa? Dá para achar que também seria mais de mil. Não é.',
             emo('globe_showing_americas', 'JÚPITER', 'QUANTAS TERRAS?'), enfase=['mil', 'Não é'], sfx='impact', titulo='MIL TERRAS?'),
        beat('Pelo volume, a conta é esta: cabem cerca de mil trezentas e vinte e uma Terras. É um número aproximado, calculado com o raio médio do planeta.',
             emo('globe_showing_americas', '1.321 TERRAS', 'PELO VOLUME'), enfase=['mil trezentas e vinte e uma', 'aproximado'], sfx='subida_tensao', broll={'fonte': 'nasa', 'q': 'Jupiter planet', 'tipo': 'photo', 'pick': 5, 'de': 0.0, 'ate': 0.7, 'credito': 'NASA · Júpiter'}),
        beat('Agora o peso. Júpiter tem cerca de trezentas e dezoito vezes a massa da Terra. Ou seja, trezentas e dezoito Terras numa balança marcariam o mesmo que ele.',
             emo('abacus', '318 TERRAS', 'DE MASSA'), enfase=['trezentas e dezoito', 'mesmo'], sfx='tick', titulo='O PESO', broll={'fonte': 'nasa', 'q': 'Jupiter planet', 'tipo': 'photo', 'pick': 6, 'de': 0.0, 'ate': 0.6, 'credito': 'NASA · Júpiter'}),
        beat('São duas contas diferentes. Volume é quanto espaço cabe. Massa é quanto matéria existe. A ponte entre as duas é a densidade: a massa dividida pelo espaço. Imagine duas caixas do mesmo tamanho: uma de algodão, outra de pedra. A de pedra pesa muito mais.',
             emo('thinking_face', 'VOLUME NÃO', 'É PESO'), enfase=['duas contas', 'densidade'], sfx='pop', titulo='VOLUME NÃO É PESO'),
        beat('A densidade média de Júpiter é de um vírgula trinta e três grama por centímetro cúbico. A da Terra é de cinco vírgula cinquenta e um. Ou seja, Júpiter é cerca de quatro vezes menos denso que o nosso planeta.',
             emo('straight_ruler', '1,33 X 5,51', 'G/CM³'), enfase=['um vírgula trinta e três', 'quatro vezes'], sfx='subida_tensao', titulo='QUATRO VEZES'),
        beat('E por que ele é tão pouco denso? Júpiter é feito sobretudo de hidrogênio e hélio, gases muito leves. A Terra tem muito mais rocha e metal, que são bem mais pesados.',
             emo('fire', 'GÁS', 'HIDROGÊNIO E HÉLIO'), enfase=['gases muito leves', 'rocha e metal'], sfx='whoosh', broll={'fonte': 'nasa', 'q': 'Jupiter atmosphere', 'tipo': 'photo', 'pick': 0, 'de': 0.0, 'ate': 0.6, 'credito': 'NASA · Júpiter'}),
        beat('Então a resposta tem duas partes: cabem mais de mil Terras dentro de Júpiter, mas ele pesa cerca de trezentas e dezoito.',
             emo('exploding_head', '1.321 E 318', 'DOIS NÚMEROS'), enfase=['duas partes', 'pouca matéria'], sfx='impact', titulo='DOIS NÚMEROS'),
        beat('Da próxima vez que alguém chamar Júpiter de pesado, pergunte: pesado em quê? Conta nos comentários: você chutou quantas Terras ele pesaria?',
             emo('thinking_face', 'SEU CHUTE?', 'NOS COMENTÁRIOS'), enfase=['pesado em quê', 'comentários'], sfx='pop', titulo='SEU CHUTE'),
    ],
}

for slug, ep in EPS.items():
    if len(sys.argv) > 1 and slug not in sys.argv[1:]:   # python escrever_roteiros.py 006_olympus_mons: só esse episódio
        continue
    pasta = RAIZ / slug
    pasta.mkdir(parents=True, exist_ok=True)
    (pasta / 'roteiro.json').write_text(json.dumps(ep, ensure_ascii=False, indent=2))
    palavras = sum(len(b['fala'].split()) for b in ep['beats'])
    print(slug, len(ep['beats']), 'beats', palavras, 'palavras (~', round(palavras / 2.9), 's a 2,9 pal/s)')
