import Redis from 'ioredis';
import RedisMock from 'ioredis-mock';
import { env } from './env.js';

const useMemory = env.memoryMode || !env.redisUrl;
const RedisClient = useMemory ? RedisMock : Redis;

export const redis = new RedisClient(useMemory ? undefined : env.redisUrl);
export const redisSub = new RedisClient(useMemory ? undefined : env.redisUrl);
