import { redis, redisSub } from '../config/redis.js';

export async function publish(channel, payload) {
  await redis.publish(channel, JSON.stringify(payload));
}

export async function subscribe(channel, handler) {
  await redisSub.subscribe(channel);
  redisSub.on('message', (ch, message) => {
    if (ch === channel) handler(JSON.parse(message));
  });
}
