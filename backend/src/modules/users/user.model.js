import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  username: { type: String, unique: true },
  walletBalance: { type: Number, default: 10000 }
}, { timestamps: true });

export const User = mongoose.model('User', UserSchema);
