import { subscribe, publish } from '../queue/pubsub.js';
import { upsertMatch } from '../modules/matches/match.service.js';
import { Match } from '../modules/matches/match.model.js';
import { openRoundIfNeeded, lockRound } from '../modules/predictions/prediction.service.js';

export async function startProcessor(io) {
  await subscribe('match.raw', async (payload) => {
    const existing = await Match.findOne({ externalMatchId: payload.externalMatchId });
    const lastOver = existing?.overs;
    const match = await upsertMatch({ ...payload, isBallRunning: true });
    if (lastOver !== payload.overs) {
      const [over, ball] = payload.overs.split('.').map(Number);
      const eventId = `${payload.externalMatchId}-${payload.overs}-${payload.score}`;
      if (match.lastEventId === eventId) return;
      match.lastEventId = eventId;
      match.balls.push({ eventId, over, ball, runs: 1, wicket: false, commentary: 'Auto event', timestamp: new Date() });
      match.isBallRunning = false;
      await match.save();
      await openRoundIfNeeded(match, over + 1, eventId);
      if (ball === 0) await lockRound(match._id, over, eventId);
      await publish('match.processed', { matchId: match._id.toString(), score: match.score, overs: match.overs, isBallRunning: match.isBallRunning });
      io.to(`match:${match._id}`).emit('match:update', { score: match.score, overs: match.overs, isBallRunning: match.isBallRunning });
    }
  });
}
