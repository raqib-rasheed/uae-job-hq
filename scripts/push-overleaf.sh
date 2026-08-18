#!/usr/bin/env bash
# Push local main.tex to Overleaf via Git (paid Overleaf feature + git token).
# Never put tokens or edit-share URLs in the HTML tracker.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
# shellcheck disable=SC1091
if [[ -f "$ROOT/.env" ]]; then
  set -a
  source "$ROOT/.env"
  set +a
fi
: "${OVERLEAF_GIT_TOKEN:?Set OVERLEAF_GIT_TOKEN in .env (Overleaf → Account Settings → Git Integration)}"
: "${OVERLEAF_PROJECT_ID:?Set OVERLEAF_PROJECT_ID in .env}"

WORKDIR="$(mktemp -d)"
cleanup() { rm -rf "$WORKDIR"; }
trap cleanup EXIT

git clone "https://git:${OVERLEAF_GIT_TOKEN}@git.overleaf.com/${OVERLEAF_PROJECT_ID}" "$WORKDIR/ol"
cp "$ROOT/cv/uae-frontend/main.tex" "$WORKDIR/ol/main.tex"
git -C "$WORKDIR/ol" add main.tex
git -C "$WORKDIR/ol" -c user.email="raqib.dev@gmail.com" -c user.name="Raqib Rasheed" \
  commit -m "Sync UAE CV from job-search repo" || true
git -C "$WORKDIR/ol" push origin HEAD
echo "Pushed to Overleaf. Recompile in the browser."
