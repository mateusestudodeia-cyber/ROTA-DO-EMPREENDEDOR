# Método de roteiro em etapas (adaptado do script-weaver, MIT)

Base: [KKenny0/script-weaver](https://github.com/KKenny0/script-weaver) (licença MIT). É um pipeline de agentes: ideia → estrutura → personagens/cenários → roteiro → storyboard → revisão. Ele precisa de API paga de LLM para rodar, e por isso **não é instalado aqui**: o próprio Claude (plano Pro) executa as etapas, e os rascunhos vão para o Ollama local quando ele existir (CLAUDE.md, regra 3). Usamos o **método** do repositório: as etapas com portão, o Story Circle, o arquétipo com falha interna e a gramática de enquadramento. Também entram as regras de retenção que o dono trouxe (05/12/2026).

**Contexto fixo:** a história é sempre do Carlos vivendo o empreendedorismo para ganhar mais dinheiro e construir riqueza (regra de ouro, `OPERACAO.md` 4F). Nada de fato histórico.

## Etapa 0. Premissa (o dono pode escrever; senão o Claude propõe a partir de `canal/arco.md`)
Responda em 4 linhas, salvas no topo do `roteiro.md`, em **Premissa:**
1. **Quer:** a forma de ganhar dinheiro que o Carlos tenta neste EP e o número da meta, em R$.
2. **Impede:** o obstáculo concreto (pessoa, regra, dinheiro, medo dele).
3. **Perde se falhar:** a aposta, que sempre toca a riqueza ou a família (a casa, o caixa, a confiança).
4. **Precisa de verdade:** a necessidade interna que é diferente do que ele quer. Exemplo: quer o contrato e precisa aprender a dizer "ainda não".

## Etapa 1. Estrutura: Story Circle (8 passos) dentro dos 6 blocos
Gere **só a estrutura** e confira antes de escrever falas. Gerar tudo de uma vez sai genérico.

| Story Circle | Bloco (4F) | No episódio do Carlos |
|---|---|---|
| 1. Você (zona de conforto) | Gancho | **Começa no meio da ação**, no momento mais tenso, com dia, lugar e número. Depois volta ("Tudo começou…"). |
| 2. Precisa | Contexto | Quanto ele tem, quanto deve, a meta de dinheiro e a nova forma de ganhar. |
| 3. Vai | Subida | Ele entra no mundo novo: cliente, fornecedor, ferramenta, livro. |
| 4. Busca | Subida | Testa, faz as contas, vende. São os 2 ou 3 números do negócio. |
| 5. Encontra | Virada | **Sucesso enganoso**: parece que deu certo (dinheiro entrando), mas não era o que ele precisava. |
| 6. Paga o preço | Virada / Consequência | O desafio em volta dele cobra o preço, com o número em R$. É o pico único do episódio. |
| 7. Volta | Consequência | Ele volta ao ponto de partida (cozinha, família, placar) com o conceito real aprendido (`pesquisa.md`). |
| 8. Mudou | Fecho | Mostre a mudança como **ação visível**, e não como frase. O placar de riqueza sobe ou cai, e abre o loop do próximo EP. |

Portão: cada passo responde "o que o Carlos acredita agora?". O passo 5 precisa enganar, e o passo 8 precisa mostrar um comportamento novo.

## Etapa 2. Personagens (arquétipo e falha)
Cada personagem do EP tem um **desejo**, uma **falha** e uma **função** na trama (mentor, obstáculo, espelho, aliado). A falha do Carlos atravessa a temporada: dizer sim rápido demais e querer provar valor. Mantenha a continuidade em `canal/personagem.json`.

## Etapa 3. Roteiro para o ouvido
- Escreva frases curtas, como se fala, e marque as pausas com `[PAUSA CURTA]`, `[PAUSA LONGA]` e `[PAUSA DRAMÁTICA]`.
- Varie o ritmo: alterne frases secas com uma frase longa.
- **Loops abertos:** plante no gancho uma promessa que só se paga no fim. Use um mistério da temporada a cada 2 ou 3 EPs.
- **Rearme a atenção** a cada 45–90 s com uma pergunta nova ou uma aposta maior, por exemplo "Só que o banco tinha outra ideia."
- **Algo novo na tela a cada 20–30 s:** um gráfico, um lugar, um personagem ou um enquadramento.
- Um único clímax (passo 6), e o fecho responde à pergunta do gancho.

## Etapa 4. Storyboard (o visual planejado **separado** da fala)
A linha **Visual:** de cada cena diz qual imagem **acrescenta** informação ou emoção, sem repetir a narração. Exemplos: a voz diz "ele estava com medo" e a tela mostra o close do rosto com a conta em vermelho ao lado; a voz diz "o contrato era grande" e a tela mostra o contador subindo até R$ 6.000 por semana.

O diretor (`cerebro/longo.js`) já aplica a gramática de enquadramento (cinematography-basics):

| Enquadramento | Quando | No motor |
|---|---|---|
| GERAL | abre cada cena e mostra onde estamos | Carlos pequeno no cenário 3D, câmera desliza |
| MÉDIO | conduz a ação e o diálogo | tamanho padrão |
| CLOSE | pico de emoção (medo, susto, raiva, decisão) | Carlos grande, câmera empurrando |

Regras do enquadramento:
- Use pelo menos 3 tamanhos por cena e nunca o mesmo 3 vezes seguidas.
- Para forçar um enquadramento num plano, escreva no `direcao.json`: `{"5.2.0":{"enq":"close"}}`.

## Etapa 5. Revisão como espectador (retenção)
1. Leia o roteiro com o cronômetro da estimativa e marque **onde você perderia o interesse**, por exemplo mais de 30 s sem nada novo ou mais de 90 s sem rearmar a atenção.
2. Reescreva **só esses trechos** com Edit e repita até não haver ponto de queda.
3. Anote o resultado no fim do `roteiro.md`, na seção **Revisão de retenção:**.

Os intervalos de tempo vêm de blogs de ferramentas de IA e não de pesquisa independente. São regras práticas, e a prova real são as métricas (`OPERACAO.md` 4C).

---

# Camada viral (05/12/2026): gancho com nota, arco de 7 batidas, rearmes, anti-IA e a nota do roteiro

O que foi usado de cada repositório. Só ideias e método: o texto é nosso, em português e para a série do Carlos.

| Repositório | Licença | O que entrou |
|---|---|---|
| [Melvynx/video-agent-skills](https://github.com/Melvynx/video-agent-skills) (studio-script) | MIT | 3 ganchos com nota de 5 pontos, gancho de tela, rearme no meio, gatilhos com tempo, 4 portões de qualidade, passada de humanização |
| [sanjeevafk/agent-skills](https://github.com/sanjeevafk/agent-skills) (viral-video-writing) | licença própria de cada skill | as 7 batidas da história (opositor, fundo do poço, virada, callback), o ciclo "pontuar e reescrever até passar" e a análise de vídeo viral |
| [advisorita/storytelling-frameworks](https://github.com/advisorita/storytelling-frameworks), [bradford-marais/video-breakdown-skill](https://github.com/bradford-marais/video-breakdown-skill) | sem licença declarada | só a ideia: entrevistar para achar o detalhe real e decompor vídeos virais em molde |

Nada foi instalado. Os repositórios dependem de API paga ou de outros serviços, como Treg e yt-dlp de terceiros. O Claude do plano Pro executa o método.

## A. Os 3 ganchos com nota (antes de escrever o corpo)
Escreva 3 ganchos com fórmulas diferentes de `canal/ganchos.md`. Cada um recebe de 0 a 2 pontos em cada critério, e só fica gancho com **7/10 ou mais**:

| Critério | 0 | 1 | 2 |
|---|---|---|---|
| Específico | abstrato | algum detalhe | número, nome ou cena ("Quarenta e oito mil reais.") |
| Tensão | afirmação | curiosidade leve | lacuna ou aposta que precisa fechar ("…a casa vai a leilão.") |
| Espectador | só sobre o Carlos | implícito | quem assiste se vê ali (dívida, contrato, família) |
| Rápido | mais de 15 palavras | de 12 a 15 | até 12 palavras, com o tema nas 5 primeiras |
| Verdadeiro | o episódio não paga | paga em parte | o episódio entrega exatamente o que prometeu |

- **Gancho de tela**, de até 6 palavras, que soma ao gancho falado e não o repete. Exemplo: falado "Quarenta e oito mil reais.", na tela "12 MESES · LEILÃO".
- **Não abra com:** cumprimento, "neste vídeo", "hoje vou", "você sabia", pergunta de sim ou não óbvia, contexto antes do conflito.

## B. As 7 batidas (encaixam no Story Circle e nos 6 blocos)
| # | Batida | No Carlos | Bloco |
|---|---|---|---|
| 1 | A decisão ou o momento mais tenso | abre no meio da ação | Gancho |
| 2 | **O opositor** (alguém ou algo diz que não vai dar) | o banco, o prazo, um cliente, um parente que duvida; aparece nos primeiros ~10% | Gancho/Contexto |
| 3 | A promessa (o Carlos responde) | "Me dá até amanhã." É o loop aberto do episódio | Contexto |
| 4 | A luta (cenas curtas de tentar e errar) | as contas, as vendas, os "não" | Subida |
| 5 | **O fundo do poço**, dito em voz alta, e quem fica do lado | a Dona Lúcia, a Bia, o Tiago | Virada |
| 6 | **A virada** (uma pequena vitória) | uma venda, um "ainda não" dito na hora certa, uma conta que fecha | Virada/Consequência |
| 7 | **O callback** (volta às pessoas e ao lugar do começo, com o resultado oposto) | a mesma cozinha, a mesma caneta, o placar que mudou | Fecho |

Registre no cabeçalho do roteiro: **Opositor:**, **Fundo do poço:**, **Virada:** e **Callback:**. O verificador cobra os quatro.
- **Saltos no tempo** rearmam a atenção: "Três dias depois.", "Sexta, nove da manhã." O selo de dia já aparece na tela.
- **Uma emoção por cena.** A trilha grande fica guardada para a virada.

## C. Rearmes e gatilhos
- No vídeo longo, **cada capítulo** (1–3 min) tem gancho, pagamento e rearme para o próximo. O verificador reprova buracos de mais de 90 s sem pergunta, "só que" ou salto no tempo.
- Gatilhos e onde entram:
  - **lacuna** no gancho;
  - **reconhecimento** ("quem já assinou sem ler?") até a 2ª frase;
  - **prova** (um número na tela) antes de 8 s;
  - **inimigo** no problema (um hábito ou mito, nunca quem assiste);
  - **quebra de padrão** entre 40% e 60%;
  - **especificidade** na lição;
  - **perda ou urgência** antes da chamada (prazo real, nunca escassez falsa).

## D. Passada anti-IA (português)
- Corte frase com cara de IA: "não é só X, é Y", "vale ressaltar", "é importante lembrar", "mergulhar", "jornada", "desvendar", "crucial", "no mundo de hoje", "imagine só", "a verdade é que", "alavancar", "potencializar", "além disso", "em suma", "incrível".
- Corte também o travessão no meio da frase. Fala de personagem começa com travessão, e isso pode.
- Releia em voz alta: cada frase tem que soar como o narrador contando para um amigo, ou como a Dona Lúcia, a Bia ou o Tiago falariam. Os fatos ficam intactos.

## E. Os 4 portões (reprovou um, reescreve)
1. **Genérico:** a frase caberia em qualquer roteiro de IA? Cada episódio tem um detalhe só do Carlos: o número dele, a cozinha, a placa da oficina.
2. **Sem estrutura:** não dá para nomear a fórmula do gancho, as 7 batidas, os rearmes e os gatilhos, ou o gancho promete A e o episódio entrega B.
3. **Intercambiável:** se der para trocar o Carlos por outro personagem sem mudar nada, falta o ângulo, o opositor ou a prova dele.
4. **Viral:** o episódio precisa ter um conceito com objeto ou dor específicos na 1ª frase, algo na tela no segundo 0 e uma única promessa.

## F. A nota do roteiro (obrigatória antes de narrar)
```bash
python3 motor/nota_roteiro.py episodios/epNN/roteiro.md
```
- O verificador gera `build/nota_roteiro.md` com uma nota de 0 a 100. São 6 critérios:
  - gancho, 25 pontos;
  - arco, 20 pontos;
  - rearmes, 20 pontos;
  - frases curtas, 15 pontos;
  - anti-IA, 15 pontos;
  - tamanho, 5 pontos.
- Aprova com **85 ou mais e nenhuma falha GRAVE**. Se reprovar, reescreva só os trechos apontados, com Edit, e rode de novo, até 5 passadas.
- É um checklist de escrita, **não previsão de views**.

## G. Aprender com vídeos virais do nicho (método do video-breakdown)
Quando o dono mandar um vídeo viral de empreendedorismo ou de história:
1. Faça a transcrição com tempos (watch-skill e whisper local) e uma folha de 8–12 quadros.
2. Rotule cada fala com a batida (1–7) e meça o intervalo entre os rearmes.
3. Escreva o **molde** do gancho com lacunas ("[número] e [prazo], senão [perda]").
4. Salve em `canal/moldes_virais.md`: **copie a forma, a ordem e o ritmo; nunca as palavras, o tema ou os personagens**.

## G2. Técnicas de série que prendem por horas (referência `bunker_temporada`)
Cada episódio do Carlos usa pelo menos 4 destas técnicas:
1. **Gancho com hora exata + som**: "4:30 da manhã. O despertador da marmita." A mesma hora volta nos episódios-marco.
2. **Contador de dias**: "Dia 12 da dívida." Na fala e na etiqueta (`**Dia por cena:**`).
3. **Inventário com número**: caixa, estoque e consumo, depois a conta ("sobra pra 6 dias"). Vai para o `CADERNO:`.
4. **As 3 regras do Carlos**: ficam no caderno e voltam quando ele é tentado a quebrar uma. Por enquanto a história mostrou duas: 1. ler a última página (EP03); 2. dinheiro da casa separado do da empresa (EP03). A 3ª tem que nascer de uma queda num episódio, nunca de fora.
5. **Plantar e pagar**: um detalhe pequeno (preço, cliente, cláusula) aparece cedo e decide um episódio adiante. Anote em `canal/personagem.json`.
6. **"Você" na hora da decisão**: "Você tem R$ 500 e duas contas." No resto, o narrador conta o que o Carlos faz.
7. **A lição aparece na ação**, nunca como moral falada.
8. **Escolha no fim**: `ESCOLHA: opção A / opção B` e a pergunta "E você?". As duas opções têm que ser defensáveis.

Frases curtas: mediana de ~8 palavras, e 1 em cada 3 frases com até 5 palavras. Use pouca pergunta no meio; a pergunta forte fica no fim.

## H. Depois de publicar
- Teste as 3 versões do gancho: uma no vídeo, e as outras no Short e no título ou na thumb.
- Leia o gráfico de retenção (OPERACAO 4C) e reescreva o molde onde o público sai. **Nenhuma ferramenta garante viralizar**: estrutura boa só aumenta a chance.
