import mongoose from 'mongoose';

const TransactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  kind: { type: String, enum: ['DEBIT', 'CREDIT'] },
  amount: Number,
  reason: String,
  balanceAfter: Number,
  referenceId: String
}, { timestamps: true });

export const Transaction = mongoose.model('Transaction', TransactionSchema);
