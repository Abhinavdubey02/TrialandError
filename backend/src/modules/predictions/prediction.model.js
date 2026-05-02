import mongoose from 'mongoose';

const PredictionRoundSchema = new mongoose.Schema({
  matchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Match', index: true },
  roundKey: { type: String, index: true },
  overNumber: Number,
  status: { type: String, enum: ['OPEN', 'LOCKED', 'SETTLED'], default: 'OPEN' },
  type: { type: String, enum: ['NEXT_OVER_RUN_RANGE', 'NEXT_OVER_WICKET'] },
  options: [String],
  outcome: String,
  startsAtEventId: String,
  closesAtEventId: String,
  settledAt: Date
}, { timestamps: true });

const UserPredictionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  roundId: { type: mongoose.Schema.Types.ObjectId, ref: 'PredictionRound', index: true },
  amount: Number,
  selectedOption: String,
  multiplier: Number,
  status: { type: String, enum: ['PENDING', 'WON', 'LOST'], default: 'PENDING' },
  payout: { type: Number, default: 0 }
}, { timestamps: true });

export const PredictionRound = mongoose.model('PredictionRound', PredictionRoundSchema);
export const UserPrediction = mongoose.model('UserPrediction', UserPredictionSchema);
