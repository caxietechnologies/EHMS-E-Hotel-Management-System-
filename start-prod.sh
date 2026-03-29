#!/usr/bin/env bash
# Elite BOT — build frontend + serve API + static (port 3001)
set -e
cd "$(dirname "$0")"
echo ""
echo "Building and starting production server (http://localhost:3001)..."
echo ""
npm run start:prod
