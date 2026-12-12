#!/usr/bin/env bash
# Cria a estrutura local do projeto Virou Viral sem sobrescrever arquivos existentes
# e sem gravar segredos.
#   bash criar_estrutura.sh                    cria ./virou-viral
#   bash criar_estrutura.sh episodio <slug>    cria ./virou-viral/episodios/AAAA-MM-DD_<slug>
# Variável opcional: VV_BASE (pasta do projeto; padrão: virou-viral)
set -euo pipefail

BASE="${VV_BASE:-virou-viral}"

# Escreve o arquivo só se ainda não existir (nunca sobrescreve material do dono).
escrever() {
  local alvo="$1"
  if [[ -e "$alvo" ]]; then
    echo "mantido:  $alvo"
    cat > /dev/null
  else
    mkdir -p "$(dirname "$alvo")"
    cat > "$alvo"
    echo "criado:   $alvo"
  fi
}

novo_episodio() {
  local slug="${1:?uso: criar_estrutura.sh episodio <slug>}"
  if [[ ! "$slug" =~ ^[a-z0-9][a-z0-9_-]*$ ]]; then
    echo "slug inválido (use minúsculas, números, _ e -): $slug" >&2
    exit 1
  fi
  local ep="$BASE/episodios/$(TZ=America/Sao_Paulo date +%F)_${slug}"
  mkdir -p "$ep"
  for f in roteiro.md storyboard.md continuidade.md assets_licenses.md; do
    escrever "$ep/$f" <<EOF
# ${f%.md} — ${slug}
(preencher; veja .claude/skills/virou-viral-manual/referencias/modelos.md)
EOF
  done
  escrever "$ep/legenda.srt" </dev/null
  escrever "$ep/legenda_publicacao.txt" <<'EOF'
(texto e hashtags; sem afirmações não verificadas)
EOF
  escrever "$ep/qa.txt" <<'EOF'
(saída do validar.sh, revisão visual e pendências; bloqueie a publicação se algo falhar)
EOF
  escrever "$ep/manifest.json" <<EOF
{
  "slug": "$(basename "$ep")",
  "versao_ferramentas": {"rtk": "", "ffmpeg": "", "blender": "", "comfyui": ""},
  "arquivos_origem": [],
  "licencas": "ver assets_licenses.md",
  "parametros_render": {"resolucao": "1080x1920", "fps": 30, "codec_video": "h264", "codec_audio": "aac"},
  "formato_final": "mp4 9:16",
  "gancho_versao": "A",
  "estado_publicacao": {"dry_run": true, "destinos": [], "id_publicacao": ""}
}
EOF
  echo "Episódio: $ep (preview.mp4 e final.mp4 serão gerados na produção)"
}

if [[ "${1:-}" == "episodio" ]]; then
  novo_episodio "${2:-}"
  exit 0
fi

mkdir -p "$BASE"/{roteiros,episodios,assets/personagens,assets/cenarios,assets/audio,renders,logs,estado}

escrever "$BASE/README.md" <<'EOF'
# Virou Viral

Histórias curtas que emocionam, surpreendem e prendem você até o fim.
Manual: .claude/skills/virou-viral-manual/SKILL.md

Regras: custo adicional zero; conteúdo original; DRY_RUN por padrão; o primeiro
envio real exige aprovação do proprietário; nenhum segredo neste projeto.
EOF

escrever "$BASE/config.example.yaml" <<'EOF'
# Copie para config.yaml (ignorado pelo Git). Sem segredos aqui.
dry_run: true
fuso: America/Sao_Paulo
horarios: ["12:00", "18:00"]
duracao_minima_s: 80
destinos:
  facebook:
    habilitado: false
    pagina: ""        # Página que o proprietário controla e aprovou
  tiktok:
    habilitado: false # só com app aprovado para publicação pública
EOF

escrever "$BASE/.env.example" <<'EOF'
# Apenas nomes de variáveis, SEM valores. Valores reais ficam no ambiente local, fora do Git.
FACEBOOK_PAGE_ID=
TIKTOK_CLIENT_KEY=
TIKTOK_CLIENT_SECRET=
EOF

escrever "$BASE/.gitignore" <<'EOF'
.env
config.yaml
modelos/
renders/
logs/
*.key
*.pem
*.token
EOF

escrever "$BASE/roteiros/banco_premissas.csv" <<'EOF'
id,premissa,relacao,ambiente,objeto_central,tipo_conflito,emocao,tipo_resolucao,aprovada
EOF

escrever "$BASE/roteiros/usados.csv" <<'EOF'
id,slug,data,relacao,ambiente,objeto_central,tipo_conflito,emocao,tipo_resolucao
EOF

escrever "$BASE/estado/publicacoes.json" <<'EOF'
{}
EOF

echo "Estrutura pronta em $BASE/. (modelos/ só deve existir se você guardar modelos localmente.)"
