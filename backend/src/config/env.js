import dotenv from 'dotenv';
dotenv.config();

export const env = {
  port: Number(process.env.PORT || 4000),
  mongoUri: process.env.MONGO_URI,
  redisUrl: process.env.REDIS_URL,
  frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:3000',
  provider: process.env.DATA_PROVIDER || 'mock',
  cricketApiKey: process.env.CRICKET_API_KEY,
  cricketApiUrl: process.env.CRICKET_API_URL,
  pollIntervalMs: Number(process.env.POLL_INTERVAL_MS || 1500),
  memoryMode: process.env.MEMORY_MODE === 'true'
};
