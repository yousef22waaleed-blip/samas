#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

echo ""
echo "========================================================"
echo "  SAMAS — AI-Driven Smart Airport Management System"
echo "========================================================"
echo ""

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js is not installed."
  echo "Please install Node.js LTS (v22.12+) from: https://nodejs.org/"
  exit 1
fi

NODE_VER="$(node -v)"
echo "[OK] Found Node.js $NODE_VER"

if ! node -e "const [maj,min]=process.versions.node.split('.').map(Number); if(maj<22||(maj===22&&min<12)) process.exit(1)"; then
  echo "[WARNING] SAMAS requires Node.js v22.12.0 or newer (found $NODE_VER)."
  echo "Please update Node.js from: https://nodejs.org/"
  exit 1
fi

if [ ! -d "node_modules" ]; then
  echo ""
  echo "[1/2] Installing dependencies (first run only)..."
  npm install
else
  echo "[1/2] Dependencies already installed."
fi

echo ""
echo "[2/2] Starting SAMAS and opening your browser..."
echo "      Press Ctrl+C to stop the server."
echo ""
npm run dev
