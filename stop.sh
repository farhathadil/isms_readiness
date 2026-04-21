#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if [ -f data/server.pid ]; then
  PID="$(cat data/server.pid)"
  if kill -0 "$PID" 2>/dev/null; then
    kill "$PID"
    echo "Stopped pid $PID"
  fi
  rm -f data/server.pid
else
  echo "Not running."
fi
