# Dissecação dos curtos (método do repo geek-magic/douyin-video-dissection)

**O que foi aproveitado:** o método de análise do repo (separar FATO medido de INFERÊNCIA; cobrir lente, movimento, edição, cor, composição, estrutura do roteiro, replicação). Os scripts de coleta do Douyin não vieram no repo e esta rede não baixa vídeos virais; por isso a dissecação foi feita nos NOSSOS curtos (evidência real) e as regras de viralização vêm de pesquisa (blogs, nível [S]).

## Dissecação de `curto_20261218_b` (107 s, 1080x1920, 30 fps)
**Fatos medidos:** 34 planos em 107,5 s = 3,2 s por plano; 43 mudanças de cena detectadas (inclui trocas de gráfico); 302 palavras (2,8 palavras/s); legenda de 1 palavra por vez; placar fixo no topo.
| Módulo | Leitura | Tipo |
|---|---|---|
| Lente | Alterna personagem em plano médio (cozinha) e gráfico azul; sempre centrado | inferência |
| Movimento | Zoom contínuo 6% por plano, soco de 7% nas palavras coloridas, tremida/clarão nas revelações | fato (código) |
| Edição | Ritmo de 3,2 s/plano é mais LENTO que a regra da casa (~2,1 s) | fato + inferência |
| Cor | Fundo azul + amarelo/verde/vermelho por significado (verde=ganho, vermelho=perda) | fato |
| Estrutura | Gancho 8 s → aperto (salário) → tentativa 1 (revenda) → virada (serviço) → conta do mês → 3 passos → habilidade → pergunta | fato |
| Ponto forte | Dois caminhos comparados em número (R$ 4/dia x R$ 80/tarde) = revelação clara | inferência |
| Pontos fracos | (1) Carlos fica parado por até ~6 s; (2) gráficos de 1 número duram ~3 s sem segunda mudança; (3) o fecho é só pergunta, sem recompensa final | inferência |

## Regras novas (entram na produção a partir daqui)
1. **Mudança visual a cada ~2 s:** frase longa vira 2 planos (personagem → gráfico ou expressão diferente), nunca um plano parado por mais de 2,5 s.
2. **Carlos reage, não posa:** troque a expressão a cada plano de personagem (surpreso, cansado, determinado...).
3. **Final com recompensa:** antes da pergunta, o placar fecha num número maior (soma de tudo que ele ganhou).
4. **Replicar o que se mede:** cada vídeo registra no `historico.json` duração e nota; ao ter métricas do Buffer, comparar retenção por estrutura e manter só o que sobe.
5. **Evidência:** afirmações de viralização seguem marcadas [S]/[NC] no guia de retenção; nada vira regra sem teste nosso.
