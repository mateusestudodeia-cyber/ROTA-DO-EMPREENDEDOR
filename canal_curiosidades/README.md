# Canal de curiosidades — "Pera, Quê?!" (nome de trabalho)

Shorts verticais de 30–45 s, um por dia. A pessoa assiste, solta um "pera, quê?!" e manda para alguém.
A regra de cada roteiro está em `ESTUDO_VIRAL.md`.

## Identidade

- **Voz**: narrador `pm_alex` (Kokoro), velocidade 1,12, cerca de 3 palavras por segundo. Tom de amigo contando um absurdo.
- **Visual**:
  - fundo azul-noite;
  - legenda Anton grande, palavra a palavra, com ênfase em amarelo `#ffd60a`;
  - título-pacote no topo, numa caixa preta com filete vermelho;
  - carimbo vermelho para "MENTIRA", "FALSO" e semelhantes.
- **B-roll**: mapas d3 (países em tamanho real), objetos 3D (Fluent Emoji, MIT), contadores, gráficos, cartões.
- **A-roll**: o "palco" principal de cada episódio (o mapa, o globo, o objeto), que a câmera empurra o tempo todo.
- **Som**:
  - whoosh em cada corte, pop em texto e riser antes de cada revelação;
  - impacto e carimbo no choque;
  - música de mistério com ducking;
  - −14 LUFS.

## Pauta (próximos episódios)

1. ✅ 001 — Esse mapa mente pra você desde a escola (Mercator)
2. Toda a água da Terra cabe numa bola de 1.385 km (USGS)
3. Por que aviões não voam em linha reta no mapa (rota ortodrômica)
4. Se a Terra fosse do tamanho de uma bola de gude, a atmosfera seria mais fina que… (escala)
5. Toda a humanidade cabe em… (escala; Ciência Todo Dia mostrou que o formato funciona)
6. A Rússia tem mais fusos horários que… (mapas)
7. O Brasil faz fronteira com quase todos os países da América do Sul, menos dois (mapa + pergunta)
8. Por que o céu é azul, mas o pôr do sol é laranja (física do cotidiano)

Antes de produzir, cada número precisa de duas fontes, listadas em `roteiro.json → fontes`.

## Como produzir um episódio

```bash
# 1. roteiro: episodios/<slug>/roteiro.json (beats com fala, ênfase, sfx, cena)
# 2. tudo de uma vez: voz → tempos das palavras → render Remotion → mixagem → MP4
/home/user/estudio/.venv/bin/python motor/produzir.py episodios/<slug>
# 3. conferência objetiva com o dissect (cortes/min, palavras/min, LUFS, textos)
uv run /home/user/0xpratzyy/dissect/plugins/dissect/skills/dissect/scripts/dissect.py episodios/<slug>/<slug>.mp4 --depth quick --lang pt
```

### Tipos de cena (`roteiro.json → beats[].cena`)

| tipo | campos |
|---|---|
| `mapa` | `cam` [início, fim] {lon, lat, zoom}; `destaques` [{pais\|grupo, cor, de}]; `mover` {pais, para:[lon,lat], de, ate} (tamanho real); `fixos`; `ladrilhar` {pais, n}; `contador` {de, para, sufixo}; `tissot`; `equador`; `rotulos`; `carimbo`; `celular`; `nota` |
| `cartao` | `emoji` (arquivo em `motor/public/emoji`), `texto`, `sub` |

## B-roll real (vídeo e foto de acervo livre)
Regra (do `/broll-director` do motion-script): nos primeiros 10 s pelo menos 2 elementos dinâmicos; nunca dois b-rolls
iguais seguidos; b-roll curto (1–2 s) cortando para a animação que explica. O b-roll mostra a coisa real, o mapa explica.

1. No beat do roteiro: `"broll": {"fonte": "nasa|commons|met", "q": "busca em inglês", "tipo": "video|photo",
   "pick": 0, "inicio": 0, "de": 0, "ate": 0.4, "credito": "NASA"}` — ou uma lista, para vários no mesmo beat.
   `de`/`ate` = fração do beat (use o tempo das palavras em `tempos.json` para cortar na palavra certa).
2. `python motor/broll.py episodios/<ep> --listar` → candidatos com licença; escolha o `pick`.
3. Com `"so_baixar": true`, o vídeo bruto vem com `folha_bruto.jpg` (12 quadros com tempo) para escolher o `inicio`.
4. `python motor/broll.py episodios/<ep>` → recorta 9:16, Ken Burns no Remotion, swoosh e flash nos cortes,
   evidência de licença em `creditos_broll.json`, conferência em `broll_folha.jpg`. Depois `produzir.py`.

Busca/licença: `stock.py` do repo dev-isaacmello/extreme-motion-design (MIT), clonado em `/home/user/dev-isaacmello/`.
Só CC0/domínio público (Commons), acervo NASA (crédito pedido, não exigido), domínio público do Met. **Cuidado:** vídeos
da NASA às vezes trazem planos de terceiros ("Courtesy …") — não use esses trechos. Wikimedia limita requisições (429);
o `broll.py` espera e tenta de novo. Pexels ficou de fora (emissão de chave pausada); Pixabay precisa de chave.

## Ferramentas instaladas (fora do repositório, reinstalar com `motor/instalar.sh`)

- **OpenMontage** (`/home/user/openmontageinc/openmontage`, AGPLv3):
  - o `audio_mixer` faz o ducking da música em todo episódio;
  - Remotion, HyperFrames, `visual_qa` e `color_grade` estão disponíveis (36 ferramentas locais);
  - render com `--browser-executable` apontando para o chrome-headless-shell.
- **dissect** (`/home/user/0xpratzyy/dissect`, MIT):
  - mede nossos vídeos e os de referência;
  - nesta nuvem o YouTube não baixa direto (o proxy bloqueia), então referências entram como arquivo local.

## Medidas do episódio 001 (dissect)

- 38,7 s, 19 planos, 27,9 cortes por minuto (os virais medidos ficam entre 18 e 22);
- 184 palavras por minuto (205 enquanto fala);
- −14,4 LUFS, pico −1,4 dBTP.
