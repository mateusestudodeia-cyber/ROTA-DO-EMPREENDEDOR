# Percepção de vídeo para avaliação (nuvem Linux, sem GPU, sem API paga)

Base: plugin **video-context** (vusallyv/video-context-plugin, MIT). Usamos a versão adaptada em
`motor/percepcao/video-context/extract.sh` (crédito e licença em `LICENSE` da mesma pasta).

## O que é usado
- **FFmpeg** (já instalado): extrai quadros uniformes e o áudio.
- **whisper.cpp (`whisper-cli`)**: transcrição local em português, modelo `ggml-base.bin` (multilíngue).
- **Claude**: abre os quadros com a ferramenta Read e escreve a avaliação. Não há análise de imagem por API externa.

## Instalação reproduzível (sessão de nuvem)
1. Modelo de transcrição (baixado do Hugging Face, ~150 MB, já está no `preparar_ambiente.sh`):
   `curl -L -o modelos/ggml-base.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin`
2. Binário whisper-cli (compilado a partir de `github.com/ggml-org/whisper.cpp`, sem GPU):
   ```bash
   git clone --depth 1 https://github.com/ggml-org/whisper.cpp.git /tmp/whisper.cpp
   cd /tmp/whisper.cpp && cmake -B build -DWHISPER_BUILD_EXAMPLES=ON -DCMAKE_BUILD_TYPE=Release
   cmake --build build -j4 --target whisper-cli
   mkdir -p ~/.local/bin && cp build/bin/whisper-cli ~/.local/bin/
   ```
3. Plugin para uso interativo no Claude Code (opcional; a produção não depende dele):
   ```bash
   claude plugin marketplace add https://github.com/vusallyv/video-context-plugin.git
   claude plugin install video-context@video-context-marketplace
   ```
Tudo isso é feito por `motor/preparar_ambiente.sh` (passos 1 e 2) quando a rotina roda.

## Uso na produção
`motor/percepcao/avaliar.sh epNN [quadros=40]` → `episodios/epNN/build/avaliacao/` (quadros `frame_*.jpg` + `transcript.txt`).
Depois, o Claude abre os quadros e a transcrição e escreve `canal/avaliacoes/epNN.md` pela rubrica `canal/avaliacao_psicologica.md`.

## Limites conhecidos
- O Whisper "base" erra palavras e às vezes inventa "[som ...]" em trechos de música; o script remove essas linhas.
  Palavras estranhas na transcrição são **alerta para ouvir o áudio**, não prova de erro na voz.
- Modelo "small" foi testado e travou com trechos de áudio longos (quase sem texto); por isso ficamos com o "base".
- Sem `yt-dlp`, só arquivos locais (o caso da produção).
