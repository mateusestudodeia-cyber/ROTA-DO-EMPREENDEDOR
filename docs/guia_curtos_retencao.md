# Guia de retenção para vídeos curtos (TikTok e Reels) — pesquisa de 17/12/2026
Pedido do dono: os curtos precisam prender mais ("mais dopaminérgico"). Confiança: [P] fonte oficial da plataforma, [S] blog/ferramenta de mercado (direcional), [NC] número sem método ou anedota (usar só como teste, medir nos nossos números).
Limite honesto: quase tudo abaixo vem de blogs de ferramentas de edição. Não há estudo rigoroso. O que é consistente entre as fontes vira regra; os números exatos não.

## O que as plataformas medem
- **Reels (Meta):** modelos preveem quanto tempo a pessoa assiste, se vai pular e se vai até o fim; entram sinais como quantos outros assistiram até o fim [P: transparency.meta.com/features/explaining-ranking/fb-reels]. A orientação da Meta para criadores: conteúdo original, que prenda do começo ao fim e estimule rever [P, de 2022].
- **TikTok:** as fontes de mercado citam tempo assistido, taxa de conclusão e reassistir como os sinais mais fortes; vídeo que dá loop pode passar de 100% de conclusão [S]. Os pesos exatos não são públicos [NC].

## Regras aplicadas a partir de 18/12/2026
1. **Gancho em 0–3 s [S]:** a decisão de ficar ou rolar sai nos 2–3 primeiros segundos. O 1º plano tem no máximo 6 palavras, com número, perigo ou pergunta. O texto aparece no 1º quadro (motor/curto.py), porque muita gente vê sem som. Teste: assistir os 3 primeiros segundos mudo; se der para saber o tema e o motivo de ficar, passou.
2. **Quebra de padrão a cada 2–3 s [S]:** o vídeo muda de plano a cada ~2 s (já é a gramática do cérebro) e o quadro dá um "soco" de zoom (+7%) em cada palavra-chave colorida (`motor/curto.py`). Nenhum plano passa de 3,5 s. A quebra tem que servir ao assunto, senão a pessoa sai ao ver o descompasso [S, Opus].
3. **Laços abertos [S]:** 2 a 3 promessas pendentes em vídeo de até 30 s ("e no fim tem a conta que quase ninguém faz"). O gancho promete, o miolo atrasa a resposta, a resposta vem no último terço. Promessa vazia vira isca e a pessoa sai: só prometa o que o vídeo entrega.
4. **Duração (decisão do dono, 17/12/2026): mínimo 90 s.** A pesquisa sugere que vídeo mais curto completa mais; o dono prefere 1:30 ou mais, então a retenção vem do RITMO: 35 a 45 planos de falas curtas (até 10 palavras), rodadas de ~25 s com mini-recompensa, placar que sobe (`hud` no plano da ideia), flash e tremida nas revelações de número, pop a cada corte e gancho de reengajamento a cada rodada. Compare com os números do canal e ajuste.
5. **Final que puxa o replay [S]:** o último plano retoma o assunto do 1º (a pessoa reassiste) e traz a pergunta "E você?" (comentário). Reassistir pesa na taxa de conclusão.
6. **Recompensa variável:** número que sobe no contador, virada ("mas e se…"), contraste (sobra 2 → sobra 4) e efeito sonoro no momento da revelação (`motor/audio_auto.py`). Uma surpresa a cada ~5 s [NC].
7. **Medir:** quando o Buffer liberar métricas (`get_aggregated_post_metrics`), comparar por tema e fórmula: visualização completa, tempo médio, comentários. O que subir vira regra, o que não subir sai.

## Fontes consultadas
- Meta, "Facebook Reels AI system" (transparência de ranqueamento) [P].
- Opus, "TikTok Hook Formulas…" e "TikTok Analytics: Which Metrics Actually Move Growth" [S].
- CapCut, "Short-form video hook patterns" [S]. Sendible, Hootsuite, Veed (algoritmo do TikTok) [S].
- Clipchamp, Descript, Socialync, Joyspace (laços abertos e lacuna de curiosidade) [S]. Joyspace cita 12% → 35% → 68% de conclusão com 0, 1 e vários laços, sem método: [NC].
