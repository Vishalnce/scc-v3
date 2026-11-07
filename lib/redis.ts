import { createClient } from "redis";

const globalForRedis = globalThis as unknown as {
  redis?: ReturnType<typeof createClient>;
  redisConnection?: Promise<ReturnType<typeof createClient>>;
};

const redis = globalForRedis.redis ?? createClient({ url: process.env.REDIS_URL });

if (!globalForRedis.redis) {
  globalForRedis.redis = redis;
}

export async function getRedis() {
  if (!redis.isOpen) {
    globalForRedis.redisConnection ??= redis.connect().then(() => redis);
  }

  return globalForRedis.redisConnection ?? redis;
}
