import client from 'prom-client';

// Create a Registry
export const register = new client.Registry();

// Add default metrics (cpu, memory, etc.)
client.collectDefaultMetrics({ register, prefix: 'node_' });

// Define custom metrics
export const rateLimitHits = new client.Counter({
    name: 'rate_limit_hits_total',
    help: 'Total number of rate limit checks',
    labelNames: ['route', 'status', 'algorithm'], // status: allowed/blocked
});

export const redisLatency = new client.Histogram({
    name: 'rate_limit_redis_latency_seconds',
    help: 'Latency of Redis operations for rate limiting',
    labelNames: ['operation'],
    buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1], // buckets from 1ms to 1s
});

// Register custom metrics
register.registerMetric(rateLimitHits);
register.registerMetric(redisLatency);
