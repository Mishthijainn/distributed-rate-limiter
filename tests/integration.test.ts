import request, { Response } from 'supertest';
import app from '../src/server';
import { redis, closeRedis } from '../src/redis/client';
import { promisify } from 'util';

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

describe('Rate Limiter Integration', () => {
    beforeAll(async () => {
        // Wait for Redis to be ready
        await redis.ping();
    });

    afterAll(async () => {
        await closeRedis();
    });

    beforeEach(async () => {
        await redis.flushall();
    });

    it('should enforce fixed window rate limit', async () => {
        // Global limit is 100/min. This test won't hit it easily. 
        // Let's test non-api route to ensure headers are present.
        const res = await request(app).get('/');
        expect(res.status).toBe(200);
        expect(res.headers['x-ratelimit-limit']).toBe('100');
        expect(res.headers['x-ratelimit-remaining']).toBeDefined();
    });

    it('should enforce token bucket limits on API endpoint', async () => {
        // Limit: 10 requests per 10 seconds.
        // Send 10 requests rapidly.
        const promises = [];
        for (let i = 0; i < 10; i++) {
            promises.push(request(app).get('/api/resource'));
        }
        const results: Response[] = await Promise.all(promises);
        results.forEach(res => {
            expect(res.status).toBe(200);
        });

        // The 11th request should fail
        const res = await request(app).get('/api/resource');
        expect(res.status).toBe(429);
        expect(res.body.error).toBe('Too Many Requests');
    });

    it('should handle race conditions correctly', async () => {
        // Send 20 concurrent requests to a limit of 10.
        // Exactly 10 should succeed, 10 should fail.
        const promises = [];
        for (let i = 0; i < 20; i++) {
            promises.push(request(app).get('/api/resource'));
        }
        const results: Response[] = await Promise.all(promises);

        const successCount = results.filter((r: Response) => r.status === 200).length;
        const failCount = results.filter((r: Response) => r.status === 429).length;

        console.log(`Race test: Success=${successCount}, Fail=${failCount}`);

        // Being distributed and async, it might be slightly off if we had network lag, 
        // but with Redis Lua scripts it MUST be exact.
        expect(successCount).toBe(10);
        expect(failCount).toBe(10);
    });

    it('should refill tokens over time (Token Bucket)', async () => {
        // Consume 10
        for (let i = 0; i < 10; i++) await request(app).get('/api/resource');

        // 11th fails
        let res = await request(app).get('/api/resource');
        expect(res.status).toBe(429);

        // Wait 1 second. Refill rate = 10 / 10sec = 1 token/sec.
        // So after 1 sec, we should have 1 token.
        await sleep(1100);

        // Should succeed now
        res = await request(app).get('/api/resource');
        expect(res.status).toBe(200);
    });
});
