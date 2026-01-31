import { redis } from '../../redis/client';
import { RateLimitConfig, RateLimiterAlgorithm, RateLimitResult } from '../types';
import fs from 'fs';
import path from 'path';

const scriptPath = path.join(__dirname, '../scripts/fixedWindow.lua');
const fixedWindowScript = fs.readFileSync(scriptPath, 'utf8');

export class FixedWindowLimiter implements RateLimiterAlgorithm {
    constructor() {
    }

    async isAllowed(key: string, config: RateLimitConfig): Promise<RateLimitResult> {
        const fullKey = config.keyPrefix ? `${config.keyPrefix}:${key}` : key;

        const result = await redis.eval(
            fixedWindowScript,
            1,
            fullKey,
            config.windowMs,
            config.max
        ) as [number, number];

        const [current, ttl] = result;
        const allowed = current <= config.max;

        return {
            total: config.max,
            remaining: Math.max(0, config.max - current),
            resetTime: Date.now() + (ttl > 0 ? ttl : config.windowMs), // Fallback if ttl is -1 (expired)
            allowed,
        };
    }
}
