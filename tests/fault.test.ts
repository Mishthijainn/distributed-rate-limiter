import { jest } from '@jest/globals';

// 1. Mock the logger module BEFORE importing anything else that uses it
// This ensures that when 'server' or 'middleware' imports logger, they get the mock.
jest.mock('../src/utils/logger', () => ({
    logger: {
        info: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
    },
}));

// 2. Import modules
import request from 'supertest';
import { redis, closeRedis } from '../src/redis/client';
import { logger } from '../src/utils/logger';

// Need to import app AFTER mocking logger so it uses the mock
import app from '../src/server';

describe('Fault Tolerance', () => {
    afterAll(async () => {
        await closeRedis();
    });

    it('should fail open (allow request) and log error when Redis is down', async () => {
        // Simulate Redis failure
        // We mock the 'eval' command which our limiters use
        const evalSpy = jest.spyOn(redis, 'eval').mockRejectedValue(new Error('Redis Connection Lost'));

        // Request should succeed (200) despite Redis error
        const res = await request(app).get('/api/resource');

        // Verification
        expect(res.status).toBe(200);

        // Verify our Fail Open logic logged the error
        expect(logger.error).toHaveBeenCalledWith(
            expect.objectContaining({ key: expect.any(String) }),
            expect.stringContaining('Fail Open')
        );

        // Cleanup
        evalSpy.mockRestore();
    });
});
