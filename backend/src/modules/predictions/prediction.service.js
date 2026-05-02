import { v4 as uuidv4 } from 'uuid';
import { PredictionRound, UserPrediction } from './prediction.model.js';
import { applyWalletTransaction } from '../wallet/wallet.service.js';

const MULTIPLIERS = {
  NEXT_OVER_RUN_RANGE: 2,
  NEXT_OVER_WICKET: 1.8
};

export async function openRoundIfNeeded(match, overNumber, startEventId) {
  const roundKey = `${match._id}:${overNumber}`;
  const existing = await PredictionRound.findOne({ roundKey });
  if (existing) return existing;
  return PredictionRound.create({
    matchId: match._id,
    roundKey,
    overNumber,
    type: 'NEXT_OVER_RUN_RANGE',
    options: ['0-5', '6-10', '11-15', '16+'],
    startsAtEventId: startEventId
  });
}

export async function lockRound(matchId, overNumber, closeEventId) {
  return PredictionRound.findOneAndUpdate(
    { matchId, overNumber, status: 'OPEN' },
    { status: 'LOCKED', closesAtEventId: closeEventId },
    { new: true }
  );
}

export async function placePrediction({ userId, roundId, selectedOption, amount }) {
  const round = await PredictionRound.findById(roundId);
  if (!round || round.status !== 'OPEN') throw new Error('Round closed');
  const dup = await UserPrediction.findOne({ userId, roundId });
  if (dup) throw new Error('Prediction already placed');

  await applyWalletTransaction({ userId, kind: 'DEBIT', amount, reason: 'Prediction stake', referenceId: roundId.toString() });
  return UserPrediction.create({ userId, roundId, selectedOption, amount, multiplier: MULTIPLIERS[round.type] || 1.5 });
}

export async function settleRound(roundId, outcome) {
  const round = await PredictionRound.findByIdAndUpdate(roundId, { status: 'SETTLED', outcome, settledAt: new Date() }, { new: true });
  const preds = await UserPrediction.find({ roundId, status: 'PENDING' });
  for (const p of preds) {
    const won = p.selectedOption === outcome;
    if (won) {
      const payout = Math.round(p.amount * p.multiplier);
      await applyWalletTransaction({ userId: p.userId, kind: 'CREDIT', amount: payout, reason: 'Prediction won', referenceId: uuidv4() });
      p.status = 'WON'; p.payout = payout;
    } else p.status = 'LOST';
    await p.save();
  }
  return round;
}
