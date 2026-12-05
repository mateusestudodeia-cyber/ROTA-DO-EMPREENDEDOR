# Biblioteca da referência "Dia 1 para virar ___ em 30 dias"
Fonte: vídeo enviado pelo dono do canal (`teste.mp4`, 576x1024, 30 fps, 64 s, 1.918 quadros; os últimos 4 s são a vinheta do TikTok).
Método: 128 quadros (2 por segundo) + tiras quadro a quadro (30 fps) nas 8 transições principais + medição de cor por pixel.
Análise de 05/12/2026. Complementa `canal/referencias_video/ref_dia1_30dias.md` (ritmo e fala).
Dados para código: `elementos.json` (paleta, tempos de animação, lista de planos).

**Regra do canal:** isto é estudo de técnica. Não copiamos o personagem, o nome, o texto nem o roteiro. O Carlos continua palito, com a nossa paleta (`canal/estetica.md`); daqui tiramos ritmo, gramática de movimento, uso de cor e tipos de infográfico.

---

## 1. Personagem (único: um rapaz, sem nome na tela)
| Parte | Como é | Cor medida |
|---|---|---|
| Cabeça | Redonda e enorme (~45% da largura da tela), sem orelhas visíveis, sem nariz | pele `#DE9F6E` |
| Cabelo | "Capacete" azul-marinho com franja em pontas | `#1B2341` |
| Olhos | Dois círculos brancos grandes com pupila preta; mudam de tamanho e de pálpebra conforme a emoção | branco `#FFFFFF`, pupila `#1A1A1A` |
| Sobrancelhas | Traço grosso escuro; é o que mais carrega a emoção | `#1B2341` |
| Boca | Traço simples (reta, curva para baixo) ou boca aberta vermelho-escura com dentes | `#7A2E2E` aprox. |
| Bochechas | Círculos rosados só nas expressões felizes | rosa claro |
| Roupa | Moletom laranja com capuz e dois cordões brancos; sombra em laranja mais escuro | `#EF7F3A` / sombra `#D06228` |
| Enquadramento | Busto, centralizado, ombros saem pela borda; cabeça no terço superior-médio | — |

### 1.1 Biblioteca de expressões (todas observadas)
| Código | Expressão | Olhos | Sobrancelhas | Boca | Extra | Usada quando a fala é… |
|---|---|---|---|---|---|---|
| E1 `neutro_atento` | séria, à espera | grandes, pupila central | retas, pouco acima | traço reto curto | — | ordem/aviso ("Esquece o espelho por hoje") |
| E2 `cansado` | exausto | pálpebras caídas até a metade | retas e baixas | curva para baixo | **olheiras roxas** sob os olhos | problema no corpo ("sono ruim deixa olheiras", "realça as marcas") |
| E3 `preocupado` | aflito | grandes, bem abertos | inclinadas para cima no meio | curva triste | — | consequência ruim ("cara de cansado", "pele desidratada") |
| E4 `dormindo` | em paz | fechados em arco (∩) | relaxadas | sorriso leve | deitado na cama ou de pé no escuro | descanso ("é sono", "enquanto você dorme", "quarto escuro e fresco") |
| E5 `feliz_animado` | entusiasmado | grandes e brilhantes | altas | **boca aberta sorrindo** com dentes | bochechas rosadas | solução e dica ("pegue sol", "um copo ao acordar") |
| E6 `confiante` | convite final | grandes | uma levemente mais alta | sorriso aberto | bochechas rosadas | chamada final ("amanhã tem Dia 2, segue") |

**Como a expressão se move:** a troca de expressão acontece **no corte** (sem morfose de um rosto para o outro). Dentro do plano há só **micro-movimento** (a cabeça sobe e desce poucos pixels, como respiração). A emoção acompanha a frase: problema → E2/E3, solução → E5, descanso → E4. A sequência E1 → E2 → E3 → E5 → E6 faz um arco de "estou mal" para "estou bem" em 60 s.

---

## 2. Ambientes
| Código | Ambiente | Elementos | Cores medidas |
|---|---|---|---|
| A1 `quarto_dia` | Quarto de dia | parede azul-clara; janela com céu e prédios azuis; cortinas vermelhas; estante à esquerda com abajur (ícone triangular vermelho) e livros coloridos; mesa/piso de madeira na frente do personagem | parede `#A8BFD8`, céu `#98CAF0`, cortina `#A0443A`, madeira `#8A5B3B` |
| A2 `quarto_noite` | Mesmo quarto à noite | parede escura; lua crescente amarela grande + lua pequena; estrelas; cortina vinho; cama com coberta azul e travesseiro branco | parede `#161B3E`, cortina `#571530`, coberta `#5579D2`, lua `#F5D76E` aprox., piso `#2A1C21` |
| A3 `grade_info` | Fundo de infográfico | azul-marinho com grade quadriculada fina, um pouco mais clara; sem personagem | `#0B1C3C` a `#07254B`, linhas ~`#163360` |

A1 e A2 são **o mesmo cenário** com luz trocada: dia = solução/energia, noite = sono/descanso. Isso economiza desenho e cria continuidade.

---

## 3. Objetos e infográficos (todos animados)
| Código | Objeto | Movimento observado | Onde aparece |
|---|---|---|---|
| O1 `anel_contador` | anel de traços em volta de "DIA 1" + contador "x/30" | os traços acendem em volta; o contador corre 6/30 → 16/30 → 27/30 e para em 1/30 | 0,0–2,5 s |
| O2 `etiqueta_riscada` | etiqueta amarela "R$ ?00" com X vermelho | surge com pop (pequena → grande) acima da cabeça, levemente inclinada | 4,4–6,3 s |
| O3 `zzz` | letras Z de tamanhos diferentes | sobem em diagonal e somem | cenas de sono |
| O4 `anel_meta` | anel com número no centro ("7 A 9 HORAS") e lua no topo | o arco verde se preenche no sentido horário | 11–13,3 s |
| O5 `celulas_pele` | bolhas rosadas + brilhos brancos | as bolhas se multiplicam e os brilhos piscam | 14,3–15,5 s |
| O6 `card_barras` | card "RECUPERAÇÃO" com gráfico de barras | as barras crescem uma a uma; a última fica verde vivo | 15,5–17,4 s |
| O7 `relogio` | relógio azul com ponteiros amarelos/brancos | entra com zoom de 0 a 100% em ~5 quadros; ponteiros giram rápido | missões, cafeína, telas |
| O8 `relogios_lua_sol` | dois relógios (lua 22:30 → sol 06:30) com seta | entram lado a lado; a seta liga os dois | 19,5–21,3 s |
| O9 `celular_proibido` | celular azul com símbolo de proibido vermelho | entra com pop e cresce um pouco | 21,3–23 s |
| O10 `celular_ondas` | celular grande no quarto escuro com ondas concêntricas | as ondas pulsam (luz da tela) | 23–25 s |
| O11 `relogio_tela_apagada` | relógio + celular preto + "−1 HORA" | o celular entra apagado depois do relógio | 25–27 s |
| O12 `sol_janela` + `selo_10min` | sol amarelo com raios na janela; selo "10 MIN" no topo | o sol nasce pequeno e cresce até a janela; o selo entra por cima | 29–32 s |
| O13 `sol_para_lua` | sol → seta → lua com Zs | o sol aparece pequeno e cresce, depois seta e lua | 32–34,5 s |
| O14 `cafe_proibido` | xícara com vapor dentro de proibido + "15:00" | o vapor sobe; o horário entra por cima | 34,5–36,5 s |
| O15 `horas_cafe` | relógio girando + palavra "HORAS" em vermelho + xícara pequena | ponteiros rodam; palavra e xícara entram em seguida | 36,5–38,5 s |
| O16 `gota` | gota d'água azul com brilho + "MISSÃO 2" | entra com pop | 38,5–40 s |
| O17 `garrafa_ml` | garrafa que enche + contador "518 ml → 1074 ml → 1629 ml" | o nível sobe e o número conta junto | 43,5–45 s |
| O18 `copo` / `garrafa_mao` | copo d'água ou garrafa ao lado do personagem | o copo enche; a garrafa entra ao lado do ombro | 45–48,3 s |
| O19 `checklist` | 3 cartões azuis com check verde | cada cartão entra crescendo, um por vez (~0,5 s entre eles) | 48,3–53,5 s |
| O20 `calendario` | calendário branco "DIA A DIA" com cabeçalho vermelho, dia 1 circulado e estrelas amarelas | a estrela pulsa/gira | 53,5–56,5 s |
| O21 `titulo_missao` | "MISSÃO 1/2" em amarelo no topo | entra com pop junto com o ícone | 17,4 s e 38,5 s |

---

## 4. Legendas (o elemento mais constante)
- **Fonte:** condensada e muito grossa, toda em maiúsculas (estilo Anton/Bebas Neue).
- **Cor:** texto branco, **contorno preto grosso** e sombra; 1 ou 2 palavras-chave por frase em cor.
- **Posição:** sempre no mesmo lugar, a ~65–75% da altura, centralizada, 1 a 2 linhas, nunca sobre o rosto.
- **Entrada:** cada frase nova entra com **pop de escala** (~40% → 100% em ~4 quadros, 0,13 s) e fica parada até a próxima.
- **Significado das cores (consistente o vídeo todo):**

| Cor | Hex medido | Significa | Exemplos |
|---|---|---|---|
| Vermelho | `#F84038` | problema, proibição, perigo | OLHEIRAS, CANSADO, PRODUTO CARO, LONGE, CAFÉ, HORAS, SEM VIDA |
| Amarelo | `#F8D008` | número, meta, destaque | DIA 1, 7 A 9 HORAS, 10 MINUTOS, 15H, HORMÔNIO DO CRESCIMENTO |
| Verde | `#30C850` | solução, meta cumprida | CHAD, MESMA HORA, RENOVA, CONCLUÍDO, SEMPRE POR PERTO |
| Azul | `#40C0F8` | tema, explicação científica | SONO, ÁGUA, ENGANA O CÉREBRO, ESCURO E FRESCO, 2 LITROS |

---

## 5. Gramática de movimento e edição
1. **Só cortes secos.** Nenhuma transição (sem fade, sem slide). O ritmo vem do corte.
2. **Um plano a cada 1,5 a 2,5 s** (29 planos em 60 s; média ~2,1 s). Nunca mais de 5 s no mesmo plano; o mais longo é o checklist, que "anda" por dentro.
3. **Tudo entra com pop:** ícones e textos nascem pequenos e crescem (0 → 100% em 4 a 6 quadros), às vezes passando um pouco do tamanho final.
4. **Sempre há algo se mexendo:** ponteiros girando, Zs subindo, ondas, bolhas, barras crescendo, nível de água subindo, estrela pulsando, contador correndo. Não existe quadro parado.
5. **Alternância A/B:** personagem no quarto (emoção) ↔ infográfico na grade (informação). Padrão típico: personagem com o problema → infográfico com o número → personagem com a solução.
6. **Números animados:** contadores (x/30, ml) contam na frente do espectador.
7. **Estrutura de série:** abre com "DIA 1/30", divide em "MISSÃO 1, MISSÃO 2", fecha com checklist + calendário com o dia marcado + "Amanhã tem Dia 2. Segue pra não perder."

---

## 6. Linha do tempo plano a plano
| # | Tempo | Ambiente | Visual | Expressão | Legenda (palavra colorida) |
|---|---|---|---|---|---|
| 1 | 0,0–2,5 | A3 | O1 anel "DIA 1", contador x/30 | — | DIA 1 PARA VIRAR **CHAD** EM 30 DIAS |
| 2 | 2,5–4,0 | A1 | personagem | E1 | ESQUECE O ESPELHO POR HOJE. |
| 3 | 4,0–6,3 | A1 | + O2 etiqueta riscada | E1 | O PRIMEIRO PASSO NÃO É **PRODUTO CARO**. |
| 4 | 6,3–7,5 | A2 | dormindo na cama, O3 Zs | E4 | É **SONO**. |
| 5 | 7,5–8,4 | A1 | personagem | E2 | SONO RUIM DEIXA **OLHEIRAS**, |
| 6 | 8,4–9,5 | A1 | personagem | E2 | PELE **SEM BRILHO** |
| 7 | 9,5–11,0 | A1 | personagem | E3 | E CARA DE **CANSADO**. |
| 8 | 11,0–13,3 | A3 | O4 anel 7 a 9 horas | — | A META: **7 A 9 HORAS** POR NOITE. |
| 9 | 13,3–14,3 | A2 | dormindo, Zs | E4 | ENQUANTO VOCÊ DORME, |
| 10 | 14,3–15,5 | A3 | O5 células "PELE" | — | A PELE SE **RENOVA**, |
| 11 | 15,5–17,4 | A3 | O6 barras "RECUPERAÇÃO" | — | E O CORPO LIBERA **HORMÔNIO DO CRESCIMENTO**. |
| 12 | 17,4–19,5 | A3 | O21 + O7 relógio | — | MISSÃO 1: **HORÁRIO FIXO**. |
| 13 | 19,5–21,3 | A3 | O8 22:30 → 06:30 | — | DEITE E ACORDE NA **MESMA HORA**. |
| 14 | 21,3–23,0 | A3 | O9 celular proibido | — | CELULAR **LONGE** DA CAMA. |
| 15 | 23,0–25,0 | A2 | O10 celular com ondas | — | A LUZ DA TELA **ENGANA O CÉREBRO**. |
| 16 | 25,0–27,0 | A3 | O11 relógio + tela apagada "−1 HORA" | — | TELAS APAGADAS **1 HORA** ANTES. |
| 17 | 27,0–29,0 | A2 | de pé no escuro | E4 | QUARTO **ESCURO** E **FRESCO**. |
| 18 | 29,0–32,0 | A1 | O12 sol nascendo + selo 10 MIN | E5 | DICA EXTRA: PEGUE **SOL** POR **10 MINUTOS**. |
| 19 | 32,0–34,5 | A3 | O13 sol → lua | — | A LUZ DA MANHÃ **REGULA O SONO**. |
| 20 | 34,5–36,5 | A3 | O14 café proibido 15:00 | — | CORTE O **CAFÉ** DEPOIS DAS **15H**, |
| 21 | 36,5–38,5 | A3 | O15 relógio + HORAS | — | A CAFEÍNA FICA **HORAS** NO CORPO. |
| 22 | 38,5–40,0 | A3 | O21 + O16 gota | — | AGORA, A **ÁGUA**. |
| 23 | 40,0–42,0 | A1 | personagem | E3 | PELE DESIDRATADA PARECE **SEM VIDA**, |
| 24 | 42,0–43,5 | A1 | personagem | E2 | E REALÇA **AS MARCAS**. |
| 25 | 43,5–45,0 | A3 | O17 garrafa enchendo (ml) | — | META: **2 LITROS** POR DIA. |
| 26 | 45,0–46,5 | A1 | + copo enchendo, sol na janela | E5 | UM COPO LOGO AO **ACORDAR**, |
| 27 | 46,5–48,3 | A1 | + garrafa | E5 | E A GARRAFA **SEMPRE POR PERTO**. |
| 28 | 48,3–53,5 | A3 | O19 checklist de 3 itens | — | CHECKLIST DO **DIA 1**: |
| 29 | 53,5–56,5 | A3 | O20 calendário | — | FEZ TUDO? **DIA 1 CONCLUÍDO**. |
| 30 | 56,5–60,0 | A1 | personagem | E6 | AMANHÃ TEM **DIA 2**. **SEGUE** PRA NÃO PERDER. |
| — | 60,0–64,0 | — | vinheta do TikTok (não faz parte do vídeo) | — | — |

---

## 7. O que já temos no nosso motor e o que falta
| Elemento da referência | No nosso motor | Situação |
|---|---|---|
| Grade de infográfico animada (A3) | `serie.gradeAnimada` | já existe |
| Anel de meta / progresso (O1, O4) | `serie.anel` | já existe (falta contador correndo dentro) |
| Relógio animado / lua → sol (O7, O8) | `serie.relogioAnimado` | já existe |
| Título "MISSÃO N" (O21) | `serie.missao` | já existe |
| Checklist entrando item a item (O19) | `serie.checklist` | já existe |
| Selo no topo ("10 MIN") (O12) | `serie.selo` | já existe |
| Legenda com contorno e palavra colorida | legenda V2 do `render.js` | já existe; conferir se o pop de 0,13 s e as 4 cores semânticas batem |
| Mesmo cenário dia/noite (A1/A2) | `biblioteca/cenarios.js` | **falta** a versão noite (troca de paleta do mesmo cenário) |
| Etiqueta de preço riscada (O2) | — | **falta** (ótima para os nossos preços em reais) |
| Contador numérico subindo (O17, "x/30") | elemento `contador` do `render.js` | já existe (usar mais: dinheiro, marmitas e dívida contando) |
| Card de gráfico de barras crescendo (O6) | — | **falta** (faturamento, custo, lucro) |
| Calendário com dia marcado (O20) | — | **falta** (prazo da dívida de 12 meses) |
| Objeto "proibido" (O9, O14) | — | **falta** (círculo vermelho cortado sobre qualquer objeto) |
| Zs, ondas, bolhas, estrela pulsando (O3, O10, O5, O20) | `efeitos.js` tem onda e brilho | **faltam** Zs subindo e bolhas |
| Expressões E1–E6 do Carlos | `carlos.js` / `personagens.js` têm neutro, feliz, rindo, triste, bravo, surpreso, pensativo, envergonhado, desesperado, determinado, cansado | **faltam**: `dormindo` (olhos fechados em arco), acessório **olheiras** e **bochechas rosadas** |
