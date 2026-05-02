#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

echo "Installing backend dependencies..."
npm --prefix backend install

echo "Installing frontend dependencies..."
npm --prefix frontend install

echo "Starting demo mode (in-memory Mongo + in-memory Redis mock)..."
(
  cd backend
  MEMORY_MODE=true DATA_PROVIDER=mock FRONTEND_ORIGIN=http://localhost:3000 PORT=4000 npm run dev
) &
BACKEND_PID=$!

(
  cd frontend
  NEXT_PUBLIC_API_URL=http://localhost:4000 npm run dev
) &
FRONTEND_PID=$!

trap 'kill $BACKEND_PID $FRONTEND_PID 2>/dev/null || true' EXIT
wait
