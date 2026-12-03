# Método de roteiro do canal (resumo prático)
Base: Egri, McKee, Snyder, Landau, Oberg, Goldberg & Rabkin (via `biblioteca/roteiro_skills/`, MIT), mais as nossas regras em `OPERACAO.md` (4B, 4D, estilo v2) e a trama em `canal/arco.md`.
Leia isto primeiro. Abra as skills só por seção, para uma dúvida de técnica.

## 1. Premissa e ideia de controle (antes de escrever uma linha)
- **Premissa** = personagem + conflito + resultado. Ex.: "Vender sem fazer a conta leva o Carlos a pagar para trabalhar."
- **Ideia de controle** = valor + causa, uma frase que o episódio prova com ação, nunca com explicação. Ex.: "O lucro vence quando a conta vem antes do aplauso."
- **Um episódio, uma premissa.** Duas premissas puxam para lados opostos.
- **Escreva o clímax primeiro** e volte: o que ele prova? Se o clímax não prova a premissa, a história está errada.
- **Teste de aposta:** "se o Carlos não fizer nada, o que ele perde?" Tem de ser concreto (dinheiro, a casa, a mãe). Sem custo real, não há episódio.

## 2. Motor da série (o que gera conflito toda semana)
Dívida e prazo + o defeito do Carlos (pressa, medo de decepcionar, vaidade) + aliados com agenda própria + o mistério do pai. Cada episódio: uma tentativa nova, um obstáculo que nasce do defeito dele, uma virada, e o placar muda (para frente ou para trás). A vitória sempre custa algo; a perda sempre ensina algo.

## 3. Estrutura do episódio
- **Teaser (0 a 20 s):** dramatizado, com ação e número, nunca uma frase abstrata. Pode vir do meio do conflito, mas **nunca responde** à pergunta do episódio.
- **3 a 4 atos de 2 a 2,5 min.** Cada ato termina num **act-out**: uma virada que nasce do personagem, não do acaso.
- **Ato 2 muda a natureza do problema** (não só aumenta o perigo). **Último ato** transforma a vitória num problema novo = gancho do próximo episódio.
- Re-gancho falado a cada 60 a 90 s (já na Seção 4B).

## 4. A cena (cada cena é uma virada de valor)
Cinco passos por cena, escritos na linha de planejamento antes da narração:
1. **Quem quer o quê** (com verbo de ação) e quem se opõe (oposição direta, não de lado).
2. **Valor de abertura** (+ ou −): esperança/medo, dinheiro/dívida, confiança/vergonha.
3. **Batidas** (ação e reação); cada batida avança. Se a mesma tática se repete com outras palavras, a cena está doente.
4. **Valor de fechamento diferente do de abertura.** Igual = cena de explicação: cortar ou transformar em ação.
5. **Ponto de virada** criado por **ação ou revelação**, nunca por conversa.
Entrar tarde, sair cedo. Mostrar a conta no guardanapo, depois nomear o conceito ("mostre, depois nomeie").

## 5. Diálogo
- Diálogo é ação: cada fala tenta mudar o outro.
- **Exposição como munição:** a informação aparece quando alguém a usa para atacar, defender ou convencer.
- Vozes distintas: Tiago fala em números; Dona Lúcia, frases curtas e práticas; Seu Jairo, provérbio de balcão; Bia, ironia; Carlos, promessas rápidas.
- Subtexto: o que se diz não é o que se quer (a mãe diz "não foi nada, filho" e a mão treme).

## 6. Cliffhangers e act-outs
- **Regra de ouro:** nasce de risco, medo ou escolha do personagem. Tem de parecer "eu devia ter visto vir, mas não vi" (plantado antes).
- Evitar o "falso susto" (perigo que se desfaz no começo do ato seguinte).
- **Tipos:** personagem em perigo, bomba-relógio, o amor/laço em jogo, virada surpresa, descoberta de segredo, perda, falta de fecho, comédia (não terminar a cena na piada).
- **Varie a saída:** nunca quatro atos fechando com fala. Pelo menos um por imagem ou objeto em silêncio (a placa do pai, o envelope, o caderno).
- Todo ato termina empurrando o Carlos para uma situação sem volta.

## 7. Narração falada (para o ouvido, não para a leitura)
Frases de até 12 palavras; uma ideia por frase; a palavra-chave no fim; números por extenso; português falado ("pra", "tá"); ler em voz alta e cortar o que enrosca. Mini pausa entre frases, pausa maior só entre blocos, pausa dramática antes de revelação (no máximo 3).

## 8. Partes de TikTok e Facebook
Cortar nos act-outs. Cada parte tem mini-arco: gancho nos 2 primeiros segundos, uma virada, uma pergunta no fim. Cabe em 60 a 96 s. Título e legenda de cada parte nascem do que acontece nela.

## 9. Diagnóstico antes de entregar (responda por escrito, curto)
1. Qual é a premissa e a ideia de controle em uma frase cada?
2. O clímax prova a premissa?
3. Se o Carlos não fizer nada, o que ele perde? É concreto?
4. Cada cena muda um valor (abertura ≠ fechamento)? Qual cena é só explicação?
5. Alguma cena repete batidas? Cortar ou fundir.
6. Cada ato termina por uma escolha ou erro do Carlos, e vem plantado antes?
7. Há um act-out por imagem ou objeto, sem fala?
8. O conceito de negócio aparece primeiro em ação e só depois nomeado?
9. Alguma fala existe só para informar o público? Reescrever como arma.
10. Há coincidência que resolve o problema? Trocar por escolha do personagem.
11. A vitória custa algo? A perda ensina algo?
12. O último ato abre um problema novo que dá vontade do próximo episódio?
Depois: `python3 motor/qa_roteiro.py episodios/epNN/roteiro.md` (medidas automáticas).

## 10. Proibições
Abrir com tema abstrato; dois clímaxes; cena sem virada; personagem falando "para o público"; vilão bobo; vitória sem custo; cliffhanger sem plantio; livro, estudo ou pessoa real com fala ou fato inventado. Valores sempre fictícios, com a conta conferida por escrito.
