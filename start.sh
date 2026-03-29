#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
#  Elite BOT  –  Start script (macOS / Linux)
#  Usage:  bash start.sh    OR    ./start.sh
# ─────────────────────────────────────────────────────────────────────────────

BACKEND_DIR="src/backend"

if [ ! -d "$BACKEND_DIR" ]; then
  echo "❌  Backend directory not found at $BACKEND_DIR"
  exit 1
fi

URL="http://localhost:5175"
echo ""
echo "Starting Elite BOT… Open $URL in your browser."
echo ""

# Open browser in background (non-blocking, works on Mac/Linux)
(sleep 2 && (open "$URL" 2>/dev/null || xdg-open "$URL" 2>/dev/null || true)) &

# Install deps if needed
if [ ! -d "node_modules" ]; then
  echo "First run – installing frontend dependencies…"
  npm install
fi
if [ ! -d "$BACKEND_DIR/node_modules" ]; then
  echo "First run – installing backend dependencies…"
  (cd "$BACKEND_DIR" && npm install)
fi

npm run dev
