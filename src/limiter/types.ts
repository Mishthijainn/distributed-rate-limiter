export interface RateLimitConfig {
    windowMs: number;
    max: number;
    keyPrefix?: string;
}

export interface RateLimitResult {
    total: number;
    remaining: number;
    resetTime: number; // Timestamp in ms
    allowed: boolean;
}

export interface RateLimiterAlgorithm {
    isAllowed(key: string, config: RateLimitConfig): Promise<RateLimitResult>;
}

export enum AlgorithmType {
    FIXED_WINDOW = 'fixed-window',
    TOKEN_BUCKET = 'token-bucket',
}
