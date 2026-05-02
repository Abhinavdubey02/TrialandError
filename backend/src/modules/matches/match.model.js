import mongoose from 'mongoose';

const BallEventSchema = new mongoose.Schema({
  eventId: { type: String, index: true },
  over: Number,
  ball: Number,
  runs: Number,
  wicket: Boolean,
  commentary: String,
  timestamp: Date
}, { _id: false });

const MatchSchema = new mongoose.Schema({
  externalMatchId: { type: String, unique: true, index: true },
  teamA: String,
  teamB: String,
  status: { type: String, enum: ['LIVE', 'UPCOMING', 'COMPLETED', 'DELAYED'] },
  score: String,
  overs: String,
  lastEventId: String,
  isBallRunning: { type: Boolean, default: false },
  balls: [BallEventSchema],
  startedAt: Date,
  completedAt: Date
}, { timestamps: true });

export const Match = mongoose.model('Match', MatchSchema);
