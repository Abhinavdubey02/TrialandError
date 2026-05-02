import { User } from '../users/user.model.js';
import { Transaction } from './transaction.model.js';

export async function getOrCreateDemoUser(username = 'demo-user') {
  let user = await User.findOne({ username });
  if (!user) user = await User.create({ username, walletBalance: 10000 });
  return user;
}

export async function applyWalletTransaction({ userId, kind, amount, reason, referenceId }) {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');

  const signed = kind === 'DEBIT' ? -amount : amount;
  if (user.walletBalance + signed < 0) throw new Error('Insufficient demo coins');

  user.walletBalance += signed;
  await user.save();

  const tx = await Transaction.create({
    userId,
    kind,
    amount,
    reason,
    referenceId,
    balanceAfter: user.walletBalance
  });

  return { user, tx };
}

export async function getWalletHistory(userId) {
  return Transaction.find({ userId }).sort({ createdAt: -1 }).limit(50);
}
