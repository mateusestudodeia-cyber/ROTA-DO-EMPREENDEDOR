# Banco de temas dos vídeos curtos (TikTok e Facebook, 2 por dia)

# FILA VIRAL (dono, 17/12/2026): temas que a pessoa QUER ver — use esta fila primeiro
Pedido do dono: temas virais, muito bem pensados. Ninguém garante viralizar; o que se faz é escolher tema com o máximo de "motivos para parar, ver até o fim, salvar e mandar para alguém". Pesquisa: os formatos que mais se repetem nas fontes são DESAFIO com prazo e revelação do resultado, "você está errado sobre isso", comparação, "espera o final" e vídeo que faz a pessoa se sentir mais esperta [S, blogs de marketing; nada rigoroso].
**Nota de viralidade (some 1 ponto para cada SIM; só produza tema com 6 ou mais de 8):**
1) Mexe num desejo que todo mundo tem (ganhar mais, sobrar dinheiro, sair do aperto)?
2) Tem número específico e surpreendente já no gancho?
3) Tem prazo ou desafio ("em 24 h", "30 dias", "com R$ 100")?
4) Tem revelação no fim que justifica ficar ("qual paga mais?", "o resultado")?
5) Contradiz uma crença comum ("vender muito = ganhar muito")?
6) A pessoa se vê nele ("eu também penso isso")?
7) Dá vontade de salvar ou mandar para um amigo (conta pronta, passo claro)?
8) Cabe numa frase de 6 palavras na tela e no título?
**Medir:** quando o Buffer liberar métricas, registre em `canal/curtos/historico.json` a nota do tema e o resultado (conclusão e tempo médio); repita o que subir, corte o que não subir.

**Formato HISTÓRIA+ENSINA (pedido do dono, 18/12):** o Carlos VIVE uma situação com número real (salário, sobra, tentativa), a história avança por "mas → então" (um problema leva ao próximo), e no meio mostra OUTRO CAMINHO de ganhar/crescer, comparado em números com o primeiro; fecha com 3 passos e pergunta. Modelo: `curto_20261218_b`. Fontes (blogs, não prova): história + virada + final satisfatório se repetem nas análises de Shorts.

## Fila (cada tema já vem com o gancho e o formato; o Carlos é o personagem; contas conferidas)
V1. **R$ 100 em 24 horas: o que dá pra fazer?** (desafio, 3 rodadas, placar no bolso; revelação: qual rodada rendeu mais) — 8/8
V2. **3 jeitos de ganhar dinheiro em 3 dias: qual paga mais por hora?** (comparação com virada; vídeo-modelo `curto_20261218_a`) — 8/8
V3. **Vender 100 brigadeiros em um dia: a conta que todo mundo faz** (e onde ela quebra) — 7/8
V4. **Um café por dia durante 10 anos: R$ 29.200** (R$ 8 x 365 x 10; "quanto sai o hábito pequeno") — 7/8
V5. **1 centavo dobrando por 30 dias vira R$ 5.368.709,12** (conta de juros em forma de aposta) — 7/8
V6. **Desafio dos 100 envelopes: R$ 5.050** (soma de 1 a 100; mostrar semana a semana) — 7/8
V7. **Você está errado: vender muito NÃO é ganhar muito** (mesmo faturamento, dois lucros) — 7/8
V8. **CLT x MEI x negócio próprio: o mesmo mês, três contas** (fonte oficial para as regras do MEI) — 7/8
V9. **O que dá pra vender com R$ 50 e ganhar o dobro até domingo** (desafio; 1 rodada por dia) — 7/8
V10. **Quanto sobra de verdade em: pastel de feira, açaí, hambúrguer artesanal** (3 produtos, 1 ranking) — 7/8
V11. **Se eu vendesse 1 por dia... e se fossem 10? 100?** (a escada da multiplicação; onde o tempo acaba) — 6/8
V12. **O erro que faz quem vende barato ganhar zero** (preço baixo x lucro; conta com dois preços) — 7/8
V13. **A venda que parece boa e quebra o caixa** (fiado e prazo; já feito em `curto_20261217_b`, refazer no formato desafio) — 6/8
V14. **Carlos fica 7 dias sem gastar com nada que não precisa: quanto sobrou?** (desafio de economia, placar diário) — 7/8
V15. **O primeiro cliente em 24 horas: 3 jeitos (sem anúncio)** (passo a passo, 3 rodadas) — 6/8
V16. **Dá pra pagar o aluguel vendendo marmita?** (a conta, o pior caso e o melhor caso) — 7/8
V17. **Dinheiro parado perde? R$ 1.000 na gaveta x aplicado** (só com taxa oficial conferida; senão, conta de exemplo) — 6/8
V18. **O que um pequeno comércio faz com R$ 1.000 extras: 3 caminhos** (estoque, anúncio, equipamento; qual dobra mais) — 6/8
V19. **Trabalhar 2 horas a mais por dia: quanto vale em um ano** (R$ por hora x 730 h) — 7/8
V20. **Preço de R$ 9,90 x R$ 10: por que o cérebro cai** (sem inventar estudo; só a conta e a lógica) — 6/8

## Banco geral (reserva)
Regra: um tema por vídeo, ensinado com uma CONTA simples (números pequenos, marcados `ficcao:true`) ou uma regra de decisão. Nada de fato real sem fonte, nada de promessa de ganho.
Antes de escolher, leia `canal/curtos/historico.json`: não repita tema e não repita a fórmula do vídeo anterior. Quando o banco acabar, crie temas novos no mesmo molde.
Gancho: fórmulas 4, 8, 9, 10, 12, 13, 14, 15 e 21 de `canal/ganchos.md` (as mais curtas). Final: sempre o cartão ESCOLHA com "E VOCÊ?".

1. Preço x lucro de um produto de R$ 15 (marmita) — FEITO
2. 3 perguntas antes de vender fiado — FEITO
3. Pare de cobrar o preço do vizinho (custo é só seu)
4. Faturamento não é lucro: vendeu 1.000, sobrou quanto?
5. Margem x markup: por que "dobrar o custo" engana
6. O pró-labore: pague o seu salário antes do lucro
7. Reserva do negócio: quantos meses de custo fixo guardar
8. Ponto de equilíbrio em 60 segundos (custo fixo ÷ margem)
9. Promoção que dá prejuízo: desconto de 20 e margem de 25
10. Cartão x Pix: quanto a maquininha come de cada venda
11. Misturar CPF com CNPJ: o erro da conta única
12. Estoque parado é dinheiro parado (compra em quantidade)
13. Cliente grande demais: quando 1 cliente paga 60 da conta
14. Contrato verbal: 3 linhas que evitam briga
15. Comprar à vista x parcelado no negócio
16. Preço de hora de trabalho: quanto vale a sua hora
17. Quem tem pressa paga duas vezes (crédito rápido)
18. Juros: R$ 1.000 a 9 ao mês viram quanto em um ano (conta)
19. Venda recorrente x venda única (assinatura de marmita)
20. Combo: como subir o ticket médio sem subir o preço
21. O caderno do caixa: 3 colunas que bastam
22. Fornecedor: 3 cotações antes de fechar
23. Frete grátis: quem paga de verdade
24. Perda e desperdício: 5 de 100 é quanto no mês
25. Primeiro funcionário: o custo real é maior que o salário
26. Meta diária: quantas vendas por dia cobrem o mês
27. Preço redondo x preço quebrado (R$ 14,90)
28. Quando dizer não a um pedido que dá prejuízo
29. Capital de giro: por que o lucro não paga a conta de amanhã
30. Fechar o dia: 5 minutos que mostram o rumo do negócio

## SÉRIE "O CARLOS TENTA" (dono, 17/12/2026): formas de ganhar dinheiro que as pessoas querem ver
Formato (90 s ou mais): o Carlos (personagem da série) tenta de 1 a 3 formas, em rodadas, com o placar "NO BOLSO" subindo. Em cada rodada: UMA forma de ganhar dinheiro e mostra o que rendeu no dia. Se rendeu algo, ele mostra que dá. Depois faz a conta que todo mundo faz de cabeça: "se eu fizesse isso todo dia, seriam R$ X por mês". Veredito no fim e o cartão "E VOCÊ?".
Regras:
- É história do personagem: nada de pessoa real, empresa real ou resultado atribuído a alguém de verdade. Todo plano com número leva `"ficcao":true`; no gancho use a fórmula 20 (A história) com `"fonte":"ficção do canal"` ou a 12 (O número).
- A conta tem que bater (some e confira antes). Resultado do dia plausível e modesto (a graça é a multiplicação, não o exagero). Mostre também o custo e o tempo gasto, para a conta ser honesta.
- Sem as palavras barradas pelo validador ("renda extra", "dinheiro fácil", "sem esforço", "garantido", "fique rico", "ganhe R$"). Use o passado ("rendeu", "sobrou", "entrou") e o "se fizesse todo dia".
- Sem aviso fixo na tela (decisão do dono). O TikTok continua marcado como conteúdo gerado por IA.

31. Vender marmita: quantas por dia para sobrar R$ 3.000 no mês
32. Doce no trabalho: brigadeiro a R$ 3, quanto sobra em 100 unidades
33. Lavar carro em casa: quanto cobrar para valer a hora
34. Revender roupa de brechó: a margem real depois do tempo e do frete
35. Freelance: quanto cobrar por hora para não trabalhar de graça
36. Vender no Instagram com anúncio: a conta do custo por venda
37. Dropshipping: frete, taxa da plataforma e anúncio comem quanto?
38. Aluguel de equipamento (furadeira, caixa de som): em quantos meses se paga
39. Aulas particulares: 10 alunos a R$ 80, e se 3 saírem?
40. Vender café na rua ou no evento: a conta do copo
41. Pet shop de bairro: banho e tosa, quantos por dia fecham o aluguel
42. Trabalhar de entregador: o ganho depois de combustível e manutenção

## EXPLICA e MOTIVA (dono, 17/12/2026): entender o dinheiro e ter coragem de agir
Dois formatos além da "Conta da Ideia". Tom: direto e animador, sempre com UMA ação pequena para fazer hoje. Motivar é dar o primeiro passo concreto, nunca prometer resultado ("você vai ficar rico" é proibido).
- **EXPLICA (conceito em 25 s):** uma palavra de dinheiro/negócio explicada com exemplo de padaria ou marmita.
- **MOTIVA (atitude + passo):** uma crença que trava ("não tenho capital") + a virada + o passo de hoje.
51. Lucro, faturamento e margem: a diferença em 25 segundos (explica)
52. O que é capital de giro, com exemplo de feira (explica)
53. Juros compostos: por que o tempo trabalha a seu favor ou contra (explica, conta com números de exemplo)
54. Renda ativa x renda passiva: o que é de verdade (explica, sem promessa)
55. Custo fixo x custo variável (explica)
56. MEI: o que é e para quem serve (explica; só com fonte oficial: gov.br, conferir antes)
57. "Não tenho dinheiro para começar": o que dá para vender com R$ 100 (motiva, com conta de exemplo)
58. O primeiro cliente: como conseguir o seu sem aparecer (motiva, passo do dia)
59. Medo de vender: 3 frases que tiram a vergonha (motiva)
60. Quem começa pequeno e anota tudo cresce: o hábito do caderno (motiva)
61. Errar barato: teste a ideia com 5 pessoas antes de gastar (motiva + passo)
62. Você não precisa de ideia nova: melhore uma que já existe no seu bairro (motiva)
63. Constância: 1 venda por dia em 30 dias (motiva, conta de exemplo)
64. Separar dinheiro pessoal do dinheiro do negócio: o primeiro passo (explica + passo)
