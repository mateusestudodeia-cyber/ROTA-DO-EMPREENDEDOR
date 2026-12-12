#!/usr/bin/env bash
# Instala o RTK oficial (rtk-ai/rtk) compilando o código no commit auditado.
# Não usa "curl | sh". Uso:
#   bash instalar.sh             instala se faltar ou se o commit não bater
#   bash instalar.sh --verificar só mostra versão, gain e sha256
set -euo pipefail

RTK_REPO="https://github.com/rtk-ai/rtk.git"
RTK_COMMIT="771733e79b5c1b654554a9344cabd14c75f32db1"
SRC="${RTK_SRC:-/root/tools/rtk}"
DEST="${RTK_BIN:-/usr/local/bin/rtk}"
export RTK_TELEMETRY_DISABLED=1

verificar() {
  if ! command -v rtk >/dev/null 2>&1; then
    echo "rtk: AUSENTE"; return 1
  fi
  rtk --version
  if rtk gain >/dev/null 2>&1; then echo "rtk gain: ok"; else echo "rtk gain: falhou (confira se é o binário certo)"; fi
  sha256sum "$(command -v rtk)"
  if [[ -d "$SRC/.git" ]]; then
    echo "commit da fonte: $(git -C "$SRC" rev-parse HEAD)"
  fi
}

if [[ "${1:-}" == "--verificar" ]]; then
  verificar
  exit $?
fi

if [[ -d "$SRC/.git" ]] && [[ "$(git -C "$SRC" rev-parse HEAD 2>/dev/null)" == "$RTK_COMMIT" ]] \
   && command -v rtk >/dev/null 2>&1 && [[ -x "$DEST" ]]; then
  echo "RTK já instalado no commit auditado."
  verificar
  exit 0
fi

command -v git >/dev/null 2>&1 || { echo "git ausente"; exit 1; }
command -v cargo >/dev/null 2>&1 || { echo "cargo ausente: instale o Rust (rustup) e rode de novo"; exit 1; }

if [[ ! -d "$SRC/.git" ]]; then
  mkdir -p "$(dirname "$SRC")"
  git clone --depth 1 "$RTK_REPO" "$SRC"
fi

# Fixa o commit auditado (busca rasa só desse commit).
git -C "$SRC" fetch --depth 1 origin "$RTK_COMMIT"
git -C "$SRC" checkout --detach "$RTK_COMMIT"

# Só o pacote do CLI. proxy/ (BUSL-1.1) fica de fora de propósito.
(cd "$SRC" && cargo build --release -p rtk --bin rtk)

install -m 0755 "$SRC/target/release/rtk" "$DEST"
echo "Instalado em $DEST"
verificar
echo
echo "Próximo passo: NÃO rode 'rtk init -g' neste projeto (instala gancho; proibido pelo CLAUDE.md)."
