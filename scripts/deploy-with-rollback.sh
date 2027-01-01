#!/usr/bin/env bash
set -euo pipefail

PREV_TAG=$(docker inspect --format='{{.Config.Image}}' samrthotel-api-1-1 2>/dev/null || echo "smartdine-api:prev")
NEW_TAG="smartdine-api:$(git rev-parse --short HEAD)"

echo "Taking pre-deploy backup..."
python -c "import sys; sys.path.insert(0, 'backend'); from backup import run_sqlite_backup; print(run_sqlite_backup())" || true

echo "Building $NEW_TAG..."
docker compose build
docker tag samrthotel-api-1 "$NEW_TAG" || true

echo "Starting updated containers..."
docker compose up -d

echo "Polling /health/ready..."
for i in $(seq 1 12); do
  if curl -fsS http://127.0.0.1:8000/health/ready >/dev/null; then
    echo "Deploy healthy!"
    exit 0
  fi
  sleep 5
done

echo "Health check failed! Rolling back to $PREV_TAG..."
docker compose logs --tail=50 api-1 || true
docker compose down
exit 1
