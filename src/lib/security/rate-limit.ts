import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Graceful degradation mechanism if env vars are missing
const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

let redisCache: Redis | null = null;
if (redisUrl && redisToken) {
    redisCache = new Redis({
        url: redisUrl,
        token: redisToken,
    });
}

/**
 * Creates an app-level sliding window rate limiter.
 * @param requests Number of allowed requests.
 * @param window The time window (e.g., "1 d" for 1 day, "1 h" for 1 hour).
 */
export function createAppRateLimiter(requests: number, window: "1 s" | "1 m" | "1 h" | "1 d") {
    if (!redisCache) return null; // Graceful bypass

    return new Ratelimit({
        redis: redisCache,
        limiter: Ratelimit.slidingWindow(requests, window),
        analytics: false,
    });
}
