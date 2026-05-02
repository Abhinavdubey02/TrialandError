import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { env } from './env.js';

let memoryServer;

export async function connectDb() {
  if (env.memoryMode) {
    memoryServer = await MongoMemoryServer.create();
    await mongoose.connect(memoryServer.getUri());
    console.log('MongoDB memory server connected');
    return;
  }
  await mongoose.connect(env.mongoUri);
  console.log('MongoDB connected');
}

export async function closeDb() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}
