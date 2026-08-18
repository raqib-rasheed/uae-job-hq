#!/usr/bin/env bash
set -euo pipefail
SRC="$(cd "$(dirname "$0")" && pwd)/agent/com.raqib.uaehunt.plist"
DEST="$HOME/Library/LaunchAgents/com.raqib.uaehunt.plist"
mkdir -p "$HOME/Library/LaunchAgents"
cp "$SRC" "$DEST"
launchctl unload "$DEST" 2>/dev/null || true
launchctl load "$DEST"
echo "Auto-hunt every 6 hours. Refresh command-center/index.html after a run."
echo "Log: command-center/data/hunt.log"
