# Canal motivacional — bíblia

Estilo copiado da referência enviada pelo dono (vídeo "TDAH", 69 s), dissecado quadro a quadro com `dissect`
(relatório em `/home/user/dissections/2026-12-17-local-6c045d08-…/`).

## O que a referência faz (medido)
| | referência | nosso ep. 001 |
|---|---|---|
| formato | 16:9, 30 fps | 1920x1080, 30 fps |
| duração | 69 s | ~59 s |
| ritmo de fala | 165 ppm, pausas de ~0,36 s | ~166 ppm (`folga` 0,38 s entre frases) |
| cortes | 13/min, todos com flash branco | 1 cena por frase (~14/min), flash em todas |
| áudio | trilha 154 BPM só ~5 dB abaixo da voz; 67% dos cortes com whoosh/batida | trilha da referência, duck −6 dB, whoosh + impacto em todo corte |

**Visual:** vazio preto, chão de grade, caixas wireframe ao longe, placas cinza flutuando. Multidão de bonecos
cinza iguais; UM herói ciano brilhando (halo sobre a cabeça, anel no chão, aura).
**Texto:** gancho em 2 linhas brancas no topo por ~4,5 s → depois UMA palavra gigante por vez no topo
(palavras de ênfase em ciano) → pílula pequena embaixo com a ideia do trecho.

**Roteiro (estrutura da referência):** frase de identidade ("X não é defeito, é vantagem") → dor do passado
("te chamaram de…") → virada ("na escola… no mercado…") → contraste ("o cara comum… você…") → autoridade
(caso real) → "eles não venceram apesar, venceram usando" → "Mas calma…" → 3 passos práticos → clímax gritado
e frase final. Segunda pessoa o tempo todo, frases de ~8 palavras.

## Como produzir
```bash
# 1. escrever episodios/<nnn_slug>/roteiro.json (beats: fala, rotulo, cena{tipo, cam, alvo, ...})
/home/user/estudio/.venv/bin/python motor/produzir.py episodios/<nnn_slug>
# vertical 9:16 (Shorts/Reels/TikTok) -> <slug>_9x16.mp4
/home/user/estudio/.venv/bin/python motor/produzir.py episodios/<nnn_slug> --vertical
```
**Voz:** Cadu (Piper `pt_BR-cadu-medium`, CC0) — no roteiro: `"voz": "cadu", "velocidade": 0.92, "piper_ruido": 0.4,
"duck": -10`. Medido com whisper sem dica: ~3,7% de palavras erradas (clara). Voz passa por passa-alta, compressor e
+3 dB em 3 kHz; a trilha leva −4 dB em 2,8 kHz e abaixa 10 dB sob a fala. Modelo: `modelos/piper/` (baixar de
huggingface `rhasspy/piper-voices`, pt/pt_BR/cadu/medium). Kokoro continua valendo com `"voz": "pm_alex"`.

Cenas disponíveis (`motor/src/cenas.tsx`): `multidao` (andando opcional), `fila` (parede), `divisao`
(rotulos3d), `foco` (objeto livro, aura), `moedas` (crescer), `torre`, `vazio`, `escada`, `final`.
Câmera: `cam: [[x,y,z] início, [x,y,z] fim]`, `alvo: [x,y,z]`.

Dependências: `cd motor && npm install`; trilha em `trilhas/` (fora do git: é áudio de terceiros).
`trilhas/ref_tdah.flac` = instrumental da referência separado com audio-separator (UVR-MDX-NET-Inst_HQ_3).

**Atenção:** a trilha é de terceiros: pode gerar Content ID/bloqueio de monetização. Para escalar, trocar por
trilha livre no mesmo andamento (~150 BPM, tom menor, épica/trap).

## Backlog de temas
1. Saia da fila (ep. 001 — feito)
2. Por que você ainda não ficou rico (o salário é o teto)
3. Disciplina vence motivação (corpo sheipado = prova diária)
4. Os 5 anos que separam você do resto (juros compostos de hábito e dinheiro)
5. Ninguém vai te salvar (responsabilidade total)
6. Seja o mais esquisito da sala (foco obsessivo)
7. Academia às 5h: o que ela ensina sobre dinheiro
8. Pare de pedir permissão para crescer
9. O primeiro milhão começa com R$ 100
10. Inveja é mapa: quem te incomoda mostra para onde ir
