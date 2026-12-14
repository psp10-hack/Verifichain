#!/usr/bin/env bash
# Free VerifiChain dev ports (macOS / Linux)
for PORT in 43123 43124; do
  PIDS=$(lsof -ti tcp:"$PORT" 2>/dev/null || true)
  if [ -n "$PIDS" ]; then
    echo "Killing process(es) on port $PORT: $PIDS"
    kill -9 $PIDS 2>/dev/null || true
  else
    echo "Port $PORT is free"
  fi
done