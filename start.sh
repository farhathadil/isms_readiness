#!/usr/bin/env bash
# ISMS Audit Ready — start script (SOP-14 change-managed deployment)
set -euo pipefail
cd "$(dirname "$0")"

export NODE_ENV="${NODE_ENV:-production}"
export PORT="${PORT:-3000}"

# Refuse to run as root (least privilege, SOP-04 §7.4)
if [ "$(id -u)" = "0" ]; then
  echo "Do not run as root. Use a dedicated service account."
  exit 1
fi

mkdir -p data/uploads
chmod 700 data

# Start under nohup if not already running
if [ -f data/server.pid ] && kill -0 "$(cat data/server.pid)" 2>/dev/null; then
  echo "Already running (pid $(cat data/server.pid))."
  exit 0
fi

nohup node server.js >> data/server.log 2>&1 &
echo $! > data/server.pid
sleep 1
echo "Started on port $PORT (pid $(cat data/server.pid)). Log: data/server.log"
