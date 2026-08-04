#!/usr/bin/env bash
# ──────────────────────────────────────────────────────────────────────────────
# stop.sh — Gracefully stop the Docling TS Demo
# Usage: ./scripts/stop.sh
# ──────────────────────────────────────────────────────────────────────────────
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
LOG_DIR="$ROOT_DIR/logs"

stop_pid() {
  local pidfile="$1"
  local name="$2"
  if [ -f "$pidfile" ]; then
    local pid
    pid=$(cat "$pidfile")
    if kill -0 "$pid" 2>/dev/null; then
      echo "🛑 Stopping $name (PID $pid)..."
      kill -TERM "$pid" 2>/dev/null || true
      sleep 1
      kill -KILL "$pid" 2>/dev/null || true
    fi
    rm -f "$pidfile"
  fi
}

stop_pid "$LOG_DIR/server.pid" "Express API"
stop_pid "$LOG_DIR/client.pid" "Vite frontend"

# Belt-and-braces: kill by process name
pkill -f "tsx.*src/server/index.ts" 2>/dev/null || true
pkill -f "vite.*--port 3000"        2>/dev/null || true

echo "✅ Docling TS Demo stopped."
