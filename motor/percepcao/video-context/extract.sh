#!/usr/bin/env bash
# Extract scene-change frames + audio transcript from a video.
# Usage: extract.sh <url-or-path> [outdir]
# Auth: set VIDEO_AUTH_HEADER (e.g. "Authorization: Bearer xxx") for private URLs.
set -euo pipefail
# Adaptado do plugin video-context (vusallyv, MIT). Mudanças: idioma pt, modelo multilíngue, amostragem uniforme.
HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$HERE/../../.."

SRC="${1:?usage: extract.sh <url-or-path> [outdir]}"
OUTDIR="${2:-}"
AUTH_HEADER="${VIDEO_AUTH_HEADER:-}"
SCENE_THRESHOLD="${SCENE_THRESHOLD:-0.4}"
FRAME_MODE="${FRAME_MODE:-uniform}"   # uniform = quadros igualmente espaçados (bom para narrativa); scene = troca de cena
WHISPER_LANG="${WHISPER_LANG:-pt}"
MAX_FRAMES="${MAX_FRAMES:-20}"
FRAME_WIDTH="${FRAME_WIDTH:-1280}"

# --- auto-bootstrap missing binaries ---
# macOS + brew: silent install (no sudo). Linux/other: instruct user to run
# /video-context:setup (avoids sudo prompts hanging non-interactive scripts).
ensure_dep() {
  local bin="$1" pkg="${2:-$1}"
  command -v "$bin" >/dev/null && return 0
  if [ "$(uname -s)" = "Darwin" ] && command -v brew >/dev/null; then
    echo "[bootstrap] installing $pkg via brew (one-time)" >&2
    brew install "$pkg" >/dev/null 2>&1 || {
      echo "[bootstrap] brew install $pkg failed — install manually" >&2
      return 1
    }
  else
    echo "[bootstrap] $bin missing — run /video-context:setup once to install deps" >&2
    return 1
  fi
}
ensure_dep ffmpeg || exit 1
ensure_dep yt-dlp || true                                          # optional; falls back to curl
(command -v whisper-cli >/dev/null || command -v whisper-cpp >/dev/null) \
  || ensure_dep whisper-cli whisper-cpp || true                    # optional; binary=whisper-cli, brew formula=whisper-cpp

WORK="${OUTDIR:-$(mktemp -d -t video-context-XXXXXX)}"
mkdir -p "$WORK"

# --- resolve source ---
if [[ "$SRC" =~ ^https?:// ]]; then
  VIDEO="$WORK/source"
  if [[ -n "$AUTH_HEADER" ]]; then
    echo "[fetch] curl with auth → $SRC" >&2
    curl -fsSL -H "$AUTH_HEADER" -o "$VIDEO.mp4" "$SRC"
    VIDEO="$VIDEO.mp4"
  elif command -v yt-dlp >/dev/null && yt-dlp -q --no-warnings -o "$VIDEO.%(ext)s" "$SRC" 2>/dev/null; then
    VIDEO=$(ls "$WORK"/source.* | head -1)
    echo "[fetch] yt-dlp → $VIDEO" >&2
  else
    echo "[fetch] curl public → $SRC" >&2
    curl -fsSL -o "$VIDEO.mp4" "$SRC"
    VIDEO="$VIDEO.mp4"
  fi
else
  [[ -f "$SRC" ]] || { echo "file not found: $SRC" >&2; exit 1; }
  VIDEO="$SRC"
fi

# --- scene-detect frames ---
echo "[frames] modo=$FRAME_MODE (scene threshold=$SCENE_THRESHOLD)" >&2
if [ "$FRAME_MODE" = "uniform" ]; then
  DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$VIDEO" | cut -d. -f1)
  FPS=$(python3 -c "print(f'{${MAX_FRAMES}/max(${DUR:-1},1):.5f}')")
  ffmpeg -hide_banner -loglevel error -i "$VIDEO" \
    -vf "fps=${FPS},scale=${FRAME_WIDTH}:-2" -q:v 3 "$WORK/frame_%03d.jpg"
else
ffmpeg -hide_banner -loglevel error -i "$VIDEO" \
  -vf "select='gt(scene,${SCENE_THRESHOLD})',scale=${FRAME_WIDTH}:-2" \
  -vsync vfr -q:v 3 \
  "$WORK/frame_%03d.jpg"
fi

# always include first + last frame
ffmpeg -hide_banner -loglevel error -i "$VIDEO" \
  -vf "select=eq(n\,0),scale=${FRAME_WIDTH}:-2" -vframes 1 -q:v 3 \
  "$WORK/frame_000_first.jpg" 2>/dev/null || true
ffmpeg -hide_banner -loglevel error -sseof -1 -i "$VIDEO" \
  -vf "scale=${FRAME_WIDTH}:-2" -update 1 -q:v 3 \
  "$WORK/frame_zzz_last.jpg" 2>/dev/null || true

# cap to MAX_FRAMES (evenly spaced across timeline)
ALL=()
while IFS= read -r f; do ALL+=("$f"); done < <(ls "$WORK"/frame_*.jpg 2>/dev/null | sort)
COUNT=${#ALL[@]}
if [ "$COUNT" -gt "$MAX_FRAMES" ]; then
  echo "[frames] $COUNT detected → trimming to $MAX_FRAMES" >&2
  KEEP_DIR="$WORK/_keep"
  mkdir -p "$KEEP_DIR"
  STEP=$(( COUNT / MAX_FRAMES ))
  [ "$STEP" -lt 1 ] && STEP=1
  i=0
  while [ "$i" -lt "$COUNT" ]; do
    cp "${ALL[$i]}" "$KEEP_DIR/"
    i=$(( i + STEP ))
  done
  rm "$WORK"/frame_*.jpg
  mv "$KEEP_DIR"/*.jpg "$WORK/"
  rmdir "$KEEP_DIR"
fi

# --- audio + transcript ---
AUDIO="$WORK/audio.wav"
TRANSCRIPT="$WORK/transcript.txt"

# whisper-cpp ships its CLI as `whisper-cli` (modern brew formula) or `whisper-cpp` (legacy / source builds)
WHISPER_BIN=""
for w in whisper-cli whisper-cpp; do
  if command -v "$w" >/dev/null; then WHISPER_BIN="$w"; break; fi
done

if ffmpeg -hide_banner -loglevel error -i "$VIDEO" -vn -ar 16000 -ac 1 "$AUDIO" 2>/dev/null \
   && [[ -s "$AUDIO" ]]; then
  if [ -n "$WHISPER_BIN" ]; then
    MODEL="${WHISPER_MODEL:-$ROOT/modelos/ggml-base.bin}"
        if [[ -f "$MODEL" ]]; then
      echo "[audio] $WHISPER_BIN model=$MODEL" >&2
      "$WHISPER_BIN" -m "$MODEL" -l "$WHISPER_LANG" -f "$AUDIO" -otxt -of "$WORK/transcript" -nt 2>/dev/null || true
      # Whisper inventa "[som de ...]" em trechos de música/silêncio: remove essas linhas e repetições seguidas
      if [ -f "$WORK/transcript.txt" ]; then
        python3 - "$WORK/transcript.txt" <<'PY'
import sys,re
p=sys.argv[1]; out=[]
for l in open(p,encoding='utf-8'):
    l=l.strip()
    if not l or re.fullmatch(r'\[.*\]',l) or (out and l==out[-1]): continue
    out.append(l)
open(p,'w',encoding='utf-8').write('\n'.join(out)+'\n')
PY
      fi
    else
      echo "(whisper installed but no model — run /video-context:setup)" > "$TRANSCRIPT"
    fi
  elif command -v whisper >/dev/null; then
    echo "[audio] openai-whisper" >&2
    whisper "$AUDIO" --model base --output_dir "$WORK" --output_format txt --language "$WHISPER_LANG" 2>/dev/null || true
    [[ -f "$WORK/audio.txt" ]] && mv "$WORK/audio.txt" "$TRANSCRIPT"
  else
    echo "(no whisper installed — run /video-context:setup)" > "$TRANSCRIPT"
  fi
else
  echo "(no audio track)" > "$TRANSCRIPT"
fi

# --- summary ---
echo ""
echo "=== VIDEO CONTEXT EXTRACTED ==="
echo "WORKDIR: $WORK"
echo ""
echo "FRAMES:"
ls -1 "$WORK"/*.jpg 2>/dev/null
echo ""
echo "TRANSCRIPT: $TRANSCRIPT"
if [[ -s "$TRANSCRIPT" ]]; then
  echo "--- transcript ---"
  cat "$TRANSCRIPT"
fi
