import express from 'express';
import http from 'http';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { connectDb } from './config/db.js';
import { env } from './config/env.js';
import { initSocket } from './realtime/socket.js';
import { startPoller } from './common/poller.js';
import { startProcessor } from './common/processor.js';
import { listHomeMatches } from './modules/matches/match.service.js';
import { Match } from './modules/matches/match.model.js';
import { PredictionRound } from './modules/predictions/prediction.model.js';
import { getOrCreateDemoUser, getWalletHistory } from './modules/wallet/wallet.service.js';
import { placePrediction } from './modules/predictions/prediction.service.js';

const app = express();
app.use(cors({ origin: env.frontendOrigin }));
app.use(express.json());
app.use(rateLimit({ windowMs: 10 * 1000, max: 100 }));

app.get('/health', (_, res) => res.json({ ok: true }));
app.get('/matches/home', async (_, res) => res.json(await listHomeMatches()));
app.get('/matches/:matchId', async (req, res) => {
  const match = await Match.findById(req.params.matchId);
  const rounds = await PredictionRound.find({ matchId: req.params.matchId }).sort({ createdAt: -1 }).limit(5);
  res.json({ match, rounds });
});
app.post('/predictions', async (req, res) => {
  try {
    const user = await getOrCreateDemoUser();
    const p = await placePrediction({ userId: user._id, ...req.body });
    res.json(p);
  } catch (e) { res.status(400).json({ error: e.message }); }
});
app.get('/wallet', async (_, res) => {
  const user = await getOrCreateDemoUser();
  const history = await getWalletHistory(user._id);
  res.json({ balance: user.walletBalance, history });
});

const server = http.createServer(app);
const io = initSocket(server, env.frontendOrigin);

await connectDb();
await startProcessor(io);
startPoller();

server.listen(env.port, () => console.log(`Backend on ${env.port}`));
