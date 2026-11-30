# Percepção de vídeo para avaliação (nuvem Linux, sem GPU, sem API paga)

Ferramenta: **watch-skill** (gAmUssA/watch-skill, MIT), em `motor/percepcao/watch/` (scripts Python + SKILL.md + commands).
Transcrição: **whisper.cpp local** (`whisper-cli`). Os modos Groq e OpenAI existem no repositório, mas não são usados aqui.

## Instalação
1. Modelo multilíngue (~150 MB, Hugging Face): `modelos/ggml-base.bin` (baixado por `preparar_ambiente.sh`).
2. whisper-cli, compilado sem GPU:
   ```bash
   git clone --depth 1 https://github.com/ggml-org/whisper.cpp.git /tmp/whisper.cpp
   cd /tmp/whisper.cpp && cmake -B build -DWHISPER_BUILD_EXAMPLES=ON -DCMAKE_BUILD_TYPE=Release
   cmake --build build -j4 --target whisper-cli && mkdir -p ~/.local/bin && cp build/bin/whisper-cli ~/.local/bin/
   ```
3. Plugin para uso interativo no Claude Code (opcional; a produção usa o script direto):
   ```bash
   claude plugin marketplace add gAmUssA/watch-skill
   claude plugin install watch@watch-skill
   ```
4. Teste de funcionamento: `motor/percepcao/avaliar.sh ep02 40` deve gerar 40 quadros e um `report.md` com "transcript_source: whisper (local)".

## Uso
`motor/percepcao/avaliar.sh epNN [quadros]` → `episodios/epNN/build/avaliacao/`. Depois o Claude abre os quadros com Read e escreve a avaliação (ver OPERACAO.md, Seção 4E).

## Limites conhecidos
- Sem yt-dlp não há download de URL; a produção usa arquivo local, que não precisa.
- Modelo base erra palavras; palavras estranhas são alerta para ouvir, não prova de erro na voz.
- O modelo "small" travou em áudio longo; por isso fica o "base".
- `--no-scene-change` garante quadros igualmente espaçados (a narrativa não tem buracos).
