# Modelos: grade de roteiro, storyboard, continuidade, manifesto e solicitação criativa

## Grade de roteiro (planejamento, ajustável)
Os tempos são uma grade; ajuste depois de gravar ou sintetizar a fala. Não acelere a ponto de a emoção parecer mecânica. Não mantenha cartela final longa sem necessidade.

| Faixa aproximada (manual: vídeo de ~48 s) | Função | Pergunta que precisa ficar clara |
|---|---|---|
| 0–2 s | Gancho visual e verbal | O que está errado ou surpreende? |
| 2–9 s | Problema concreto | O que aconteceu? |
| 9–16 s | Consequência pessoal | Por que isso importa para alguém? |
| 16–26 s | Interrupção ou decisão | O que muda a direção da história? |
| 26–38 s | Ação e payoff | O que acontece de forma visível? |
| 38–48 s | Revelação ou consequência | O que a história acrescenta depois da resolução? |
| Final | Fecho ou CTA | Qual é a única ação que faz sentido pedir? |

Com a duração mínima de 80 s decidida pelo proprietário, estenda o **problema**, a **consequência** e a **ação**, e inclua uma virada extra no meio. Não estique o final.

## Storyboard: uma linha por plano
| Campo | O que escrever |
|---|---|
| Tempo | entrada e saída aproximadas do plano |
| Objetivo | qual informação ou emoção o plano comunica |
| Enquadramento | plano aberto, médio, close ou detalhe |
| Ação | um movimento principal, com começo e resultado visíveis |
| Rosto e gesto | mudança de sobrancelhas, olhar, boca, mãos ou postura |
| Câmera | fixa ou movimento simples, direção e velocidade |
| Continuidade | roupa, posição, objeto, iluminação e estado emocional |
| Fala | texto exato e personagem que fala |
| Som | ambiente, ação, trilha e momento de entrada/saída |
| Legenda | texto, quebra de linha, posição e sincronização |
| Corte | ação, fala ou som que justifica a transição |

Cada plano tem **uma ideia visual dominante**. Para uma cena gerada por modelo, descreva: estado inicial, ação concreta, resultado final, câmera e som. Preserve o estado final necessário ao próximo plano.

## Ficha de continuidade (por personagem e ambiente)
- Personagem: idade aproximada, traços faciais, cabelo, roupa, paleta, postura, modo de falar, sotaque, timbre, estado emocional no início da cena.
- Ambiente: localização, iluminação, paleta, objetos fixos.
- Objetos importantes e a posição deles: telefone, bolsa, chave, documento, veículo ou item que move a trama. Se um objeto muda de mão, mostre a troca. Se a história depende de um elemento visual (uma cadeira vazia, um bilhete), confirme que ele permanece consistente nos planos seguintes.

## Tabela de variedade (preencher por premissa e comparar com `roteiros/usados.csv`)
`relação entre personagens | ambiente | objeto central | tipo de conflito | emoção dominante | tipo de resolução`

## Instruções para ferramentas
Gere **uma instrução por plano** (ou por bloco compatível com a ferramenta atual). Uma ação principal por plano. Inclua fala exata, referência de personagem aprovada, câmera, iluminação, som e estado final. **Não inclua nomes de parâmetros presumidos**: confira o esquema real da ferramenta primeiro.

## `manifest.json` (por episódio, sem credenciais)
```json
{
  "slug": "AAAA-MM-DD_slug",
  "versao_ferramentas": {"rtk": "", "ffmpeg": "", "blender": "", "comfyui": ""},
  "arquivos_origem": [],
  "licencas": "ver assets_licenses.md",
  "parametros_render": {"resolucao": "1080x1920", "fps": 30, "codec_video": "h264", "codec_audio": "aac"},
  "formato_final": "mp4 9:16",
  "gancho_versao": "A",
  "estado_publicacao": {"dry_run": true, "destinos": [], "id_publicacao": ""}
}
```

## Modelo de solicitação criativa (um por episódio)
> O texto original do manual foi cortado na margem do PDF em três linhas (Estética, Recursos e a regra final). Foram completadas de forma coerente com o resto do manual.

```
Crie uma história curta original para o perfil Virou Viral.

Público: [descrever em uma frase]
Tema emocional: [ex.: reconciliação, coragem, justiça, pertencimento]
Premissa permitida: [ideia original]
Temas/elementos a evitar: [lista]
Duração-alvo: no mínimo 80 segundos (decisão do proprietário), ajustável à história
Formato: vertical 9:16
Idioma: português brasileiro natural
Estética: animação 3D semirrealista de personagens humanos, com acabamento cinematográfico, pele e tecidos detalhados, atuação facial expressiva porém natural, movimentos com peso e continuidade entre planos; não usar visual infantil, cabeçudo, de brinquedo ou anime; identidade visual original
CTA: [nenhum / ação única e pertinente]
Recursos disponíveis: [Blender, ComfyUI local se validado, FFmpeg, áudio existente]

Entregue:
1. Premissa em uma frase e motivo para ela funcionar visualmente.
2. Roteiro falado, com nome de quem fala e duração estimada.
3. Storyboard por plano: tempo, enquadramento, ação observável, expressão,
   gesto, câmera, fala, som, legenda, continuidade e ponto de corte.
4. Ficha de cada personagem e ambiente.
5. Lista de assets necessários e verificação de licença.
6. Riscos de clareza, continuidade, custo, direitos e produção local.
7. Uma versão alternativa do gancho, sem mudar o restante da história.

Não copie a referência. Não invente depoimentos, resultados, métricas ou fatos.
Não prometa renda, alcance ou viralização. Não use APIs, serviços remotos,
créditos, planos pagos ou GPU em nuvem. Se um recurso local não estiver
disponível, proponha uma alternativa mais simples e aguarde autorização antes
de instalar algo novo.
```
