#!/usr/bin/env bash
# ──────────────────────────────────────────────────────────────────────────────
# start.sh — Start the Docling TS Demo in detached mode
# Usage: ./scripts/start.sh
# ──────────────────────────────────────────────────────────────────────────────
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

# ─── Load .env ────────────────────────────────────────────────────────────────
if [ -f ".env" ]; then
  export $(grep -v '^#' .env | xargs)
fi

PORT="${PORT:-3001}"
CLIENT_PORT=3000
LOG_DIR="$ROOT_DIR/logs"

mkdir -p "$LOG_DIR"

# ─── Install dependencies if needed ──────────────────────────────────────────
if [ ! -d "node_modules" ]; then
  echo "📦 Installing backend dependencies..."
  npm install
fi

if [ ! -d "src/client/node_modules" ]; then
  echo "📦 Installing frontend dependencies..."
  npm install --prefix src/client
fi

# ─── Kill any previous instances ─────────────────────────────────────────────
pkill -f "tsx.*src/server/index.ts" 2>/dev/null || true
pkill -f "vite.*--port $CLIENT_PORT"  2>/dev/null || true

sleep 1

# ─── Start backend ────────────────────────────────────────────────────────────
echo "🚀 Starting Express API on port $PORT..."
nohup npx tsx src/server/index.ts > "$LOG_DIR/server.log" 2>&1 &
SERVER_PID=$!
echo "$SERVER_PID" > "$LOG_DIR/server.pid"

# ─── Start frontend ───────────────────────────────────────────────────────────
echo "🚀 Starting Vite dev server on port $CLIENT_PORT..."
nohup npx vite --config src/client/vite.config.ts src/client \
  --port $CLIENT_PORT > "$LOG_DIR/client.log" 2>&1 &
CLIENT_PID=$!
echo "$CLIENT_PID" > "$LOG_DIR/client.pid"

# ─── Wait a moment then verify ───────────────────────────────────────────────
sleep 3

if kill -0 "$SERVER_PID" 2>/dev/null && kill -0 "$CLIENT_PID" 2>/dev/null; then
  echo ""
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  echo " ✅  Docling TS Demo is running!"
  echo ""
  echo "   🌐  Frontend  : http://localhost:$CLIENT_PORT"
  echo "   🔧  API       : http://localhost:$PORT"
  echo "   ❤️   Health    : http://localhost:$PORT/api/health"
  echo ""
  echo "   Logs → $LOG_DIR/"
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  echo ""
  echo "💡 To use Docling conversion features, also start docling-serve:"
  echo "   podman run -p 5001:5001 -e DOCLING_SERVE_ENABLE_UI=1 quay.io/docling-project/docling-serve"
  echo ""
  echo "   Stop the demo: ./scripts/stop.sh"
else
  echo "❌ One or more processes failed to start. Check $LOG_DIR/"
  exit 1
fi
