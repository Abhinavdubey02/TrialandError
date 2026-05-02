#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

echo "Installing backend dependencies..."
npm --prefix backend install

echo "Installing frontend dependencies..."
npm --prefix frontend install

echo "Starting backend + frontend for public demo..."
(
  cd backend
  HOST=0.0.0.0 MEMORY_MODE=true DATA_PROVIDER=mock FRONTEND_ORIGIN=* PORT=4000 npm run dev
) &
BACKEND_PID=$!

(
  cd frontend
  NEXT_PUBLIC_API_URL=http://127.0.0.1:4000 npm run dev -- -H 0.0.0.0 -p 3000
) &
FRONTEND_PID=$!

cleanup() {
  kill $BACKEND_PID $FRONTEND_PID ${TUNNEL_PID:-} 2>/dev/null || true
}
trap cleanup EXIT

echo "Waiting for frontend to start on :3000..."
for i in {1..90}; do
  if curl -sSf http://127.0.0.1:3000 >/dev/null 2>&1; then
    break
  fi
  sleep 1
done

if ! curl -sSf http://127.0.0.1:3000 >/dev/null 2>&1; then
  echo "Frontend did not become ready in time."
  exit 1
fi

start_cloudflared() {
  local cf_bin="${ROOT_DIR}/.bin/cloudflared"
  mkdir -p "${ROOT_DIR}/.bin"

  if [ ! -x "$cf_bin" ]; then
    echo "Downloading cloudflared..."
    curl -fsSL "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64" -o "$cf_bin"
    chmod +x "$cf_bin"
  fi

  local log_file="${ROOT_DIR}/.cloudflared.log"
  : > "$log_file"
  "$cf_bin" tunnel --url http://127.0.0.1:3000 --no-autoupdate --edge-ip-version 4 >"$log_file" 2>&1 &
  TUNNEL_PID=$!

  for _ in {1..40}; do
    if ! kill -0 "$TUNNEL_PID" >/dev/null 2>&1; then
      return 1
    fi
    url=$(grep -Eo 'https://[-a-z0-9]+\.trycloudflare\.com' "$log_file" | tail -n1 || true)
    if [ -n "${url:-}" ]; then
      echo "Public URL: $url"
      return 0
    fi
    sleep 1
  done
  return 1
}

echo "Opening Cloudflare tunnel..."
if start_cloudflared; then
  wait
else
  echo "Cloudflare tunnel failed, falling back to localtunnel..."
  npx localtunnel --port 3000 --print-requests &
  TUNNEL_PID=$!
  wait
fi
