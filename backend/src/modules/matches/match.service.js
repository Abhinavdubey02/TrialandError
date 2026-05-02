import { Match } from './match.model.js';

export async function upsertMatch(payload) {
  return Match.findOneAndUpdate(
    { externalMatchId: payload.externalMatchId },
    payload,
    { upsert: true, new: true }
  );
}

export async function listHomeMatches() {
  const [live, upcoming, completed] = await Promise.all([
    Match.find({ status: 'LIVE' }).sort({ updatedAt: -1 }).limit(10),
    Match.find({ status: 'UPCOMING' }).sort({ startedAt: 1 }).limit(10),
    Match.find({ status: 'COMPLETED' }).sort({ completedAt: -1 }).limit(3)
  ]);
  return { live, upcoming, completed };
}
