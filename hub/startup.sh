#!/bin/sh
set -e
echo "[startup] Running database migrations..."
alembic -c migrations/alembic.ini upgrade head
echo "[startup] Running seed check..."
python seed.py
echo "[startup] Starting uvicorn..."
PORT="${PORT:-8000}"
if [ "$ENVIRONMENT" = "development" ]; then
    exec uvicorn main:app --host 0.0.0.0 --port "$PORT" --reload
else
    exec uvicorn main:app --host 0.0.0.0 --port "$PORT" --workers 2
fi
