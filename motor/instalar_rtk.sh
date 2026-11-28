#!/bin/bash
# Instala o RTK (rtk-ai/rtk, binário oficial do GitHub) se ainda não existir. Idempotente e à prova de falha (nunca derruba a rotina).
command -v rtk >/dev/null 2>&1 && { echo "rtk ok: $(rtk --version 2>&1 | head -1)"; exit 0; }
D=$(mktemp -d); cd "$D" || exit 0
if curl -fsL -o rtk.tgz https://github.com/rtk-ai/rtk/releases/latest/download/rtk-x86_64-unknown-linux-musl.tar.gz && tar xzf rtk.tgz 2>/dev/null; then
  B=$(find . -type f -name rtk | head -1)
  if [ -n "$B" ]; then
    chmod +x "$B"
    mkdir -p "$HOME/.local/bin"; cp "$B" "$HOME/.local/bin/rtk"
    [ -w /usr/local/bin ] && cp "$B" /usr/local/bin/rtk
    export PATH="$HOME/.local/bin:$PATH"
    echo "rtk instalado: $(rtk --version 2>&1 | head -1)  (use: export PATH=\$HOME/.local/bin:\$PATH)"; exit 0
  fi
fi
echo "rtk indisponível: siga sem ele (comandos normais, saída curta)"; exit 0
