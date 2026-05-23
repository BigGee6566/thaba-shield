#!/bin/sh
set -e
echo "[startup] Running database migrations..."
alembic -c migrations/alembic.ini upgrade head
echo "[startup] Running seed check..."
python seed.py
echo "[startup] Starting uvicorn..."
if [ "$ENVIRONMENT" = "development" ]; then
    exec uvicorn main:app --host 0.0.0.0 --port 8000 --reload
else
    exec uvicorn main:app --host 0.0.0.0 --port 8000 --workers 2
fi
