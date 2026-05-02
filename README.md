# Real-time Cricket Prediction Platform (Demo Coins Only)

## Instant Demo (single command)
Run from repo root:

```bash
npm run demo
```

This boots:
- Backend on `http://localhost:4000` with `MEMORY_MODE=true` (in-memory MongoDB + Redis mock)
- Frontend on `http://localhost:3000`
- Mock cricket live feed (`DATA_PROVIDER=mock`)


## Try on Mobile (temporary public URL)
Run:

```bash
npm run demo:public
```

This starts the app and opens a temporary Cloudflare Tunnel (`trycloudflare.com`) URL that you can open from your phone. It falls back to localtunnel if needed.
Notes:
- URL is ephemeral and valid only while the command is running.
- First load can be slow because tunnel/dev servers need warmup.
- Use only for demo/testing (not production).

## Architecture
API Fetcher -> Redis Pub/Sub Queue -> Processing Engine -> Socket.io -> Next.js clients.

## Folder Structure
- `backend/`: Express + Socket.io + Mongo + Redis services.
- `frontend/`: Next.js realtime UI.
- `docker-compose.yml`: local orchestration.
- `scripts/demo-dev.sh`: one-command local demo runner.

## Database Schema
- `users`: username, walletBalance (starts at 10000)
- `transactions`: debit/credit ledger
- `matches`: live state, scores, overs, ball events
- `predictionrounds`: dynamic per-over rounds (OPEN/LOCKED/SETTLED)
- `userpredictions`: submitted picks and settlement status

## Full Setup (real infra)
1. `cp backend/.env.example backend/.env`
2. Update provider:
   - Mock: `DATA_PROVIDER=mock`
   - Real API: `DATA_PROVIDER=real` + `CRICKET_API_URL` + `CRICKET_API_KEY`
3. Start infrastructure (Redis + Mongo) then run:
   - `cd backend && npm i && npm run dev`
   - `cd frontend && npm i && npm run dev`
4. Open `http://localhost:3000`

## Real-time Guarantees
- Polling every 1-2 sec (`POLL_INTERVAL_MS`)
- Duplicate event prevention via `lastEventId`
- Prediction rounds auto open/lock by over progression
- Ball-running state blocks prediction placement
- Settlement is backend-only logic

## Deployment
- Frontend: Vercel
- Backend: EC2/ECS
- Redis: ElastiCache
- MongoDB: Atlas
