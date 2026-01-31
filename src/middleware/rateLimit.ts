import { Request, Response, NextFunction } from 'express';
import { LimiterFactory } from '../limiter/factory';
import { logger } from '../utils/logger';
import { rateLimitHits, redisLatency } from '../utils/metrics';
import { AlgorithmType, RateLimitConfig } from '../limiter/types';

export interface RateLimitOptions {
    algorithm?: AlgorithmType;
    windowMs: number;
    max: number;
    keyGenerator?: (req: Request) => string;
    keyPrefix?: string;
    skip?: (req: Request) => boolean;
}

export const rateLimit = (options: RateLimitOptions) => {
    const algorithmType = options.algorithm || AlgorithmType.FIXED_WINDOW;
    const limiter = LimiterFactory.getLimiter(algorithmType);

    const config: RateLimitConfig = {
        windowMs: options.windowMs,
        max: options.max,
        keyPrefix: options.keyPrefix || 'rl',
    };

    return async (req: Request, res: Response, next: NextFunction) => {
        if (options.skip && options.skip(req)) {
            return next();
        }

        const key = options.keyGenerator ? options.keyGenerator(req) : req.ip || 'unknown';

        try {
            const endTimer = redisLatency.startTimer({ operation: 'isAllowed' });
            const result = await limiter.isAllowed(key, config);
            endTimer();

            res.set('X-RateLimit-Limit', result.total.toString());
            res.set('X-RateLimit-Remaining', result.remaining.toString());
            res.set('X-RateLimit-Reset', result.resetTime.toString());

            if (!result.allowed) {
                rateLimitHits.inc({ route: req.path, status: 'blocked', algorithm: algorithmType });
                logger.warn({ key, ...config }, 'Rate limit exceeded');
                res.status(429).json({
                    error: 'Too Many Requests',
                    message: 'Rate limit exceeded, please try again later.',
                    retryAfter: new Date(result.resetTime).toISOString(),
                });
                return;
            }

            rateLimitHits.inc({ route: req.path, status: 'allowed', algorithm: algorithmType });
            next();
        } catch (err) {
            logger.error({ err, key }, 'Rate limiter error (Fail Open)');
            // Fail Open: Allow request to proceed if Redis is down
            next();
        }
    };
};
