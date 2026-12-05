# Cérebro: ideia → vídeo no estilo da casa

```
ideia (texto do dono)
  → cerebro/ideias/<slug>.json      (plano: 12–16 planos, ver ESTILO.md)
  → node cerebro/compilar.js cerebro/ideias/<slug>.json
        valida (≤14 palavras, tipos, gráficos, alternância) e gera episodios/<slug>/{plano.json, roteiro.md, cenas.js}
  → bash cerebro/produzir.sh <slug>
        narra (Kokoro), sincroniza, renderiza (Three.js + SVG) e entrega episodios/<slug>/<slug>.mp4
```

## Formato do plano

```json
{
  "slug": "milho_safra",
  "titulo": "Como dobrar a sua colheita de milho",
  "personagem": "carlos",
  "cenario": "cozinha",
  "planos": [
    {"tipo":"abertura","fala":"Dia um para dobrar a colheita em trinta dias.","dia":1,"total":30,"cores":{"dobrar":"verd"}},
    {"tipo":"personagem","fala":"Adubo caro não resolve sozinho.","expr":"preocupado","etiqueta":"R$ 900","cores":{"caro":"verm"}},
    {"tipo":"info","fala":"O problema é o espaçamento.","titulo":"MISSÃO 1","grafico":{"tipo":"comparacao","a":"🌱","b":"🌽","rotA":"SEMENTE","rotB":"ESPIGA"}}
  ]
}
```

Campos do plano `personagem`:
- `expr`: veja a tabela em ESTILO.md.
- `cenario`: quarto ou cozinha.
- `luz`: dia ou noite.
- `mov`: dolly, pan, sobe ou orbita.
- `icone`: um emoji.
- `etiqueta`: preço riscado.
- `selo`: texto opcional.

Regras fixas:
- O slug não pode ser `epNN`. Os episódios oficiais usam outro fluxo, descrito em `OPERACAO.md`.
- Tempo de produção: cerca de 1,5 min de CPU para um vídeo de 30 s.
- O exemplo completo está em `cerebro/ideias/futebol_chute.json`.
