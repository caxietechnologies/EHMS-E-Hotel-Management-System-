#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
#  Elite BOT  –  One-click setup for macOS / Linux
#  Usage:  bash setup.sh
# ─────────────────────────────────────────────────────────────────────────────
set -e

echo ""
echo "╔══════════════════════════════════════════════════╗"
echo "║          Elite BOT  –  Setup Script             ║"
echo "╚══════════════════════════════════════════════════╝"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
  echo "❌  Node.js is not installed."
  echo "    Please install it from: https://nodejs.org  (LTS version recommended)"
  exit 1
fi

NODE_VER=$(node -v | cut -c2- | cut -d. -f1)
if [ "$NODE_VER" -lt 18 ]; then
  echo "❌  Node.js v18 or higher is required (you have $(node -v))."
  echo "    Download LTS from: https://nodejs.org"
  exit 1
fi

echo "✅  Node.js $(node -v) found"

# Install dependencies
echo ""
echo "📦  Installing dependencies..."
npm install

echo ""
echo "✅  Setup complete!"
echo ""
echo "╔══════════════════════════════════════════════════╗"
echo "║   Start the app:                                 ║"
echo "║     npm start                                    ║"
echo "║                                                  ║"
echo "║   Then open:  http://localhost:3000              ║"
echo "╚══════════════════════════════════════════════════╝"
echo ""
