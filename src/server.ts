import express from 'express';
import { env } from './config/env';
import { rateLimit } from './middleware/rateLimit';
import { AlgorithmType } from './limiter/types';

const app = express();
app.use(express.json());

// Global limiter: 100 req / 1 min by IP
app.use(rateLimit({
    windowMs: 60 * 1000,
    max: 100,
    keyPrefix: 'global',
    algorithm: AlgorithmType.FIXED_WINDOW
}));

// API Endpoint specific limiter: 10 req / 10 sec by API Key (if header present) or IP
const apiLimiter = rateLimit({
    windowMs: 10 * 1000,
    max: 10,
    keyPrefix: 'api',
    algorithm: AlgorithmType.TOKEN_BUCKET,
    keyGenerator: (req) => {
        return (req.headers['x-api-key'] as string) || req.ip || 'unknown';
    }
});

app.get('/', (req, res) => {
    res.send('Distributed Rate Limiter Service');
});

import { register } from './utils/metrics';

// ... imports

app.get('/metrics', async (req, res) => {
    res.set('Content-Type', register.contentType);
    res.send(await register.metrics());
});

app.get('/api/resource', apiLimiter, (req, res) => {
    res.json({ message: 'Resource accessed successfully', timestamp: Date.now() });
});

// Configure dynamic limits (simulated)
app.post('/api/config', (req, res) => {
    // This would update some config store
    res.json({ message: 'Config updated (simulated)' });
});

if (require.main === module) {
    app.listen(env.PORT, () => {
        console.log(`Server running on port ${env.PORT}`);
    });
}

export default app;
