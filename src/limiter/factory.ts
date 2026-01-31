import { RateLimiterAlgorithm, AlgorithmType } from './types';
import { FixedWindowLimiter } from './algorithms/fixedWindow';
import { TokenBucketLimiter } from './algorithms/tokenBucket';

export class LimiterFactory {
    private static limiters: Map<AlgorithmType, RateLimiterAlgorithm> = new Map();

    static getLimiter(type: AlgorithmType): RateLimiterAlgorithm {
        if (!this.limiters.has(type)) {
            switch (type) {
                case AlgorithmType.FIXED_WINDOW:
                    this.limiters.set(type, new FixedWindowLimiter());
                    break;
                case AlgorithmType.TOKEN_BUCKET:
                    this.limiters.set(type, new TokenBucketLimiter());
                    break;
                default:
                    throw new Error(`Unsupported algorithm type: ${type}`);
            }
        }
        return this.limiters.get(type)!;
    }
}
