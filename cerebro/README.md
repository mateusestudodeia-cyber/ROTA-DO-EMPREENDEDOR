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
  "gancho": {"formula":12,"opcoes":[
    {"formula":12,"texto":"Dia um para dobrar a colheita em trinta dias."},
    {"formula":4,"texto":"O erro que todo produtor comete no espaçamento."},
    {"formula":8,"texto":"E se o milho rendesse o dobro no mesmo chão?"}]},
  "planos": [
    {"bloco":"gancho","tipo":"abertura","fala":"Dia um para dobrar a colheita em trinta dias.","dia":1,"total":30,"cores":{"dobrar":"verd"}},
    {"bloco":"promessa","tipo":"personagem","fala":"Adubo caro não resolve sozinho.","expr":"preocupado","etiqueta":"R$ 900","cores":{"caro":"verm"}},
    {"bloco":"bloco1","tipo":"info","fala":"O problema? O espaçamento.","titulo":"MISSÃO 1","grafico":{"tipo":"comparacao","a":"🌱","b":"🌽","rotA":"SEMENTE","rotB":"ESPIGA"}}
  ]
}
```

Fórmulas de roteiro (do guia dos 11 agentes, agente roteirista), conferidas pelo compilador em `cerebro/roteirista.js`:
- `gancho`: 3 opções, cada uma com o número da fórmula de `canal/ganchos.md`, e a escolhida em `formula`. As fórmulas 3 e 18 são proibidas. As 19 e 20 exigem `fonte`.
- Cada plano leva um `bloco`, nesta ordem: `gancho` (≤30 s) → `promessa` → `bloco1`…`bloco5` (de 3 a 5 blocos, e cada um abre renovando a curiosidade) → `chamada` → `fecho`.
- A fala não tem travessão nem promessa de ganho. Número ou fato real leva `fonte`, ou `ficcao:true`; sem isso, é marcado [CONFERIR].
- O número do título precisa ser falado no gancho.
- Não repita a fórmula do vídeo anterior: informe-a em `formula_anterior`.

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
