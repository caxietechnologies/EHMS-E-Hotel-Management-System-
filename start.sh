#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
#  Elite BOT  –  Start script (macOS / Linux)
#  Usage:  bash start.sh    OR    ./start.sh
# ─────────────────────────────────────────────────────────────────────────────

# Install deps if needed
if [ ! -d "node_modules" ]; then
  echo "First run – installing dependencies…"
  npm install
fi

# Try to open browser
URL="http://localhost:3000"
echo ""
echo "Starting Elite BOT… Open $URL in your browser."
echo ""

# Open browser in background (non-blocking, works on Mac/Linux)
(sleep 2 && (open "$URL" 2>/dev/null || xdg-open "$URL" 2>/dev/null || true)) &

npm start
