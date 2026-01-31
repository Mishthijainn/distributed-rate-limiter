import { redis } from '../../redis/client';
import { RateLimitConfig, RateLimiterAlgorithm, RateLimitResult } from '../types';
import fs from 'fs';
import path from 'path';

const scriptPath = path.join(__dirname, '../scripts/tokenBucket.lua');
const tokenBucketScript = fs.readFileSync(scriptPath, 'utf8');

export class TokenBucketLimiter implements RateLimiterAlgorithm {
    async isAllowed(key: string, config: RateLimitConfig): Promise<RateLimitResult> {
        const fullKey = config.keyPrefix ? `${config.keyPrefix}:${key}` : key;

        const capacity = config.max;
        // refill rate: tokens per ms
        const refillRate = config.max / config.windowMs;
        const now = Date.now();

        // TTL: Window size * 2 just to be safe, or at least window size. 
        // If we haven't touched it in a window, it's full.
        const ttl = config.windowMs;

        const result = await redis.eval(
            tokenBucketScript,
            1,
            fullKey,
            capacity,
            refillRate,
            now,
            1, // requested
            ttl
        ) as [number, number]; // [allowed, remaining_tokens]

        const [allowedNum, remaining] = result;
        const allowed = allowedNum === 1;

        return {
            total: capacity,
            remaining: Math.floor(remaining),
            resetTime: now + ttl, // Approximation for token bucket
            allowed,
        };
    }
}
