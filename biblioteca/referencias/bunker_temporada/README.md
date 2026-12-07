# Referência "Temporada 1 no bunker" (série de stick figure)
Fonte: YouTube `LokQ3i8OtPA`, compilação da Temporada 1 (~2h20, 1280x720, 30 fps). O dono subiu o vídeo ao Drive; usamos uma cópia temporária, lida por trechos (nunca o arquivo inteiro), que foi apagada depois da análise.
Método:
- 3 folhas de 12 quadros (início, meio e fim);
- 1 tira quadro a quadro (30 fps) num corte;
- paleta medida por quantização de 6 quadros;
- transcrição inteira para a análise da fala.

Análise de 06–07/12/2026. Os dados para código estão em `elementos.json`.

**Regra do canal:** isto é estudo de técnica de **série**. Não copiamos o personagem (capacete amarelo), o bunker, os bordões, o texto nem o roteiro. O Carlos continua sendo o Carlos, e a história continua sendo a de ganhar dinheiro empreendendo. Daqui tiramos como uma série prende a pessoa por horas.

---

## 1. Por que essa série prende (o que vale para o Carlos)
| Técnica deles | Como funciona | Tradução para a Rota |
|---|---|---|
| **Gancho com hora exata + som** | "5:47 da manhã. A sirene toca." | "4:30 da manhã. O despertador da marmita." Abre o episódio na hora concreta em que o dinheiro aperta. |
| **Ritual que volta** | A mesma hora reaparece nos marcos (dia 365, final) | A mesma hora abre os episódios-chave. Quando ela volta, o público sente o caminho percorrido. |
| **Contador de dias** | "Dia 64… Dia 485" organiza tudo | **"DIA N da dívida"**, contando desde a descoberta do envelope (EP03). Etiqueta no canto e na fala. |
| **Inventário com número** | Litros, quilos, "divide o que sobra pelo consumo" | **Caixa e estoque**: "R$ 2.400 no caixa, 40 marmitas por dia, sobra para 6 dias". Já temos o placar; ganha o **diário**. |
| **3 regras na parede** | Escritas em vermelho, citadas nas horas críticas | **3 regras do Carlos** (do pai e das quedas). Aparecem quando ele é tentado a quebrar uma. |
| **Plantar e pagar** | O código das batidas volta para decidir o fim | Cada episódio planta um detalhe (cláusula, cliente, preço) que decide um episódio adiante. |
| **Segunda pessoa** | "Você puxa a lona" | Use "você" nos momentos de decisão: "Você tem R$ 500 e duas contas. Qual paga?". Não no episódio inteiro, porque o Carlos tem nome e família. |
| **Lição na ação** | "Três pontos de apoio, sempre." Nunca vira moral | A lição financeira aparece como gesto ou regra que ele cumpre, nunca como "a moral é…". |
| **Escolha no fim** | "E você, X ou Y?" em tela dividida | **Cartão de escolha**: "E VOCÊ? Pegar o empréstimo │ Cortar o cardápio". Gera comentário e liga ao próximo episódio. |

## 2. Fala (medido na transcrição)
Medidas:
- 179 palavras por minuto;
- frase mediana de 8 palavras;
- 30% das frases com até 5 palavras.

O ritmo vem de frases curtas encadeadas, não de falar rápido. Exemplos do padrão (estrutura, não o texto deles):
- Ação + consequência em 2 frases: "Você abre a caixa. Está vazia."
- Número dito e depois explicado: "Oito mil litros. Dá para 90 dias. Se ninguém desperdiçar."
- Pouca pergunta durante o episódio; a pergunta forte fica no fim.

## 3. Edição visual
| Item | Deles | Nosso hoje | Decisão |
|---|---|---|---|
| Duração do plano | mediana ~3,6 s, média 5–7 s, até 43 s | mediana 2,2 s | **Manter 2,2 s** na explicação. Nos momentos de ação ou tensão, **segurar 4–6 s** e deixar a ação acontecer dentro do plano. |
| Ação dentro do plano | personagem anda e a lona sobe em arco revelando as caixas (~0,9 s) | gráficos entram com pop | Revelar com movimento (gaveta abre, lona, tampa) |
| Transição | corte seco, de exterior noturno para interior | corte seco | igual |
| Legenda | pequena e baixa, condensada, 1 palavra amarela | Anton grande, 2 palavras coloridas | Manter a nossa (validada); nas cenas tensas, no máximo 1 cor |
| Relógio regressivo | canto superior direito, conta durante "você tem 8 minutos" | não tínhamos | **novo**: `serie.cronometro` |
| Etiqueta do dia | "DIA 443" no canto superior direito | não tínhamos | **novo**: `serie.etiquetaDia` |
| Diário | página de caderno com letra de mão azul | não tínhamos | **novo**: `serie.diario` ("CADERNO DO CARLOS") |
| Escolha final | tela dividida + "E VOCÊ?" | chamada simples | **novo**: `serie.escolha` |
| Luz | lâmpada com cone de luz quente sobre fundo marrom; exterior azul-noite | cenário 3D dia/noite | usar o cone de luz no cenário de noite |

## 4. Paleta medida
Tons escuros e dessaturados:
- fundo `#11171F`;
- preto `#04050A`;
- madeira `#29241F`;
- terra `#957F5C`;
- cinza-azulado `#5D687D`;
- cards navy `#1E2736`.

O branco da legenda é `#EDEEF1`, e o papel do diário é `#FBF5EA`. A paleta da Rota é mais viva e continua a mesma. Os tons acima servem só para as cenas de noite e de tensão.

## 5. Tira quadro a quadro (26,3 s, 30 fps)
Quadro 1 mostra o exterior noturno (casa com janela acesa e cerca). Corte seco para o porão: lâmpada no teto com cone de luz e o cronômetro "7:46" no canto.

Nos 26 quadros seguintes, o personagem entra andando pela esquerda com ciclo de pernas. A lona verde sobe girando em arco e revela as caixas empilhadas. A legenda "VOCÊ PUXA A LONA" fica parada o tempo todo, e quem conta a história é a ação.

## 6. O que NÃO levar
- Clima de sobrevivência e medo: o tom da Rota é de esforço e esperança.
- Plano de 43 s parado: no Shorts e no TikTok isso mata a retenção.
- Personagem sem nome em segunda pessoa o tempo todo: o Carlos tem nome, família e passado.
