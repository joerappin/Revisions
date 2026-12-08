#!/bin/zsh
# ReviZ dans le Terminal (bouton « ReviZ » du Dock) : lance ce dossier sur le port 3001 avec les messages visibles,
# ouvre un tunnel Cloudflare vers ce serveur et copie la nouvelle adresse web dans le presse-papier.
# Le port 3000 et le lien fixe GitHub Pages restent à la version de fond (launchd, ~/ReviZ).
# Ctrl+C ou fermer la fenêtre arrête le serveur et le tunnel.
DIR="${0:A:h}"; cd "$DIR"
export PATH="/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin"
export PORT="${PORT:-3001}"
LOG="$DIR/data"; mkdir -p "$LOG"; TLOG="$LOG/tunnel-terminal.log"

if lsof -iTCP:$PORT -sTCP:LISTEN -t >/dev/null 2>&1; then
  URL=$(cat "$LOG/adresse-terminal.txt" 2>/dev/null)
  if [[ -n "$URL" ]]; then
    print -n "$URL" | pbcopy
    echo "ReviZ tourne déjà. Adresse web (copiée dans le presse-papier) : $URL"
  else
    echo "ReviZ tourne déjà sur le port $PORT."
  fi
  open "http://localhost:$PORT"; exit 0
fi
[[ -d node_modules ]] || npm install

# Tunnel internet, en parallèle du serveur
: > "$TLOG"; rm -f "$LOG/adresse-terminal.txt"
cloudflared tunnel --no-autoupdate --url "http://localhost:$PORT" >> "$TLOG" 2>&1 &
TUNNEL=$!
trap 'kill $TUNNEL 2>/dev/null; rm -f "$LOG/adresse-terminal.txt"' EXIT INT TERM HUP

( until curl -s -m 2 -o /dev/null -f "http://localhost:$PORT/api/status"; do sleep 1; done
  open "http://localhost:$PORT"
  for i in {1..60}; do
    URL=$(grep -o 'https://[a-z0-9-]*\.trycloudflare\.com' "$TLOG" | grep -v '//api\.' | head -1)
    [[ -n "$URL" ]] && break; sleep 1
  done
  if [[ -z "$URL" ]]; then
    echo "\n⚠️  Pas d'adresse web : le tunnel n'a pas démarré (voir $TLOG)\n"; exit
  fi
  for i in {1..30}; do curl -s -m 10 -o /dev/null -f "$URL/api/status" && break; sleep 2; done
  echo "$URL" > "$LOG/adresse-terminal.txt"
  print -n "$URL" | pbcopy
  osascript -e "display notification \"$URL\" with title \"ReviZ en ligne\" subtitle \"Adresse copiée dans le presse-papier\""
  echo "\n🌐 Adresse web (copiée dans le presse-papier) : $URL\n"
) &

npm start
