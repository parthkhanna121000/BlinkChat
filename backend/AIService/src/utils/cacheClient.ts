import { Redis } from "ioredis"; // ✅ Named import
import crypto from "crypto";
import logger from "./logger.js";

let redisClient: Redis | null = null;

export function getCacheClient(): Redis | null {
  if (!process.env.REDIS_URL) return null;

  if (!redisClient) {
    redisClient = new Redis(process.env.REDIS_URL, {
      maxRetriesPerRequest: 2,
      connectTimeout: 5000,
      lazyConnect: true,
    });

    redisClient.on("connect", () => logger.info("Redis connected"));
    redisClient.on("error", (err: Error) => {
      logger.error("Redis error", { err: err.message });
      redisClient = null;
    });
  }

  return redisClient;
}

export function buildCacheKey(...parts: string[]): string {
  const raw = parts.join("|");
  const hash = crypto.createHash("sha256").update(raw).digest("hex").slice(0, 16);
  return `blinkchat:ai:${parts[0]}:${hash}`;
}

export async function closeCacheClient(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
    logger.info("Redis disconnected");
  }
}