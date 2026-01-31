# 🛡️ Distributed Rate Limiter

A production-grade, distributed rate-limiting service built from first principles. Designed for high-concurrency environments using **Node.js**, **TypeScript**, and **Redis**.

## 🚀 Features

- **🛡️ Distributed & Atomic**: Uses custom **Redis Lua scripts** to ensure correctness across multiple service instances without race conditions.
- **⚡ High Performance**: Capable of handling **1800+ RPS** on a specific route with sub-50ms p50 latency.
- **🧠 Multiple Algorithms**:
  - **Fixed Window**: Simple, memory-efficient.
  - **Token Bucket**: Handles burst traffic gracefully.
- **🔌 Fail-Open Design**: Automatically degrades gracefully (allows traffic) if Redis becomes unavailable.
- **📊 Observability**:
  - **Structured Logging**: JSON logs via `pino`.
  - **Prometheus Metrics**: Exposes `/metrics` with hit counts and latency histograms.

---

## 🛠️ Tech Stack

- **Runtime**: Node.js (v18+)
- **Language**: TypeScript (Strict Mode)
- **Framework**: Express.js
- **Coordination**: Redis (Lua Scripting)
- **Validation**: Zod
- **Testing**: Jest, Supertest, Autocannon

---

## 🏁 Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 18+

### 1. Start Infrastructure

```bash
docker-compose up -d
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Run Development Server

```bash
npm run dev
```

### 3. Run Development Server

```bash
npm run dev
```

The server will start on `http://localhost:3000`.

📖 **[View Full API Documentation](API.md)**

---

## 🧪 Testing & Verification

### Run Unit & Integration Tests

Includes race condition verification and fault tolerance checks.

```bash
npm test
```

### Run Load / Stress Test

Simulates **100 concurrent connections** to verify throughput and rate limiting accuracy.

```bash
npm run benchmark
```

---

## 📦 Deployment

### Environment Variables

Create a `.env` file (or set in orchestrator):

```env
PORT=3000
REDIS_URL=redis://your-production-redis:6379
NODE_ENV=production
```

### Dockerfile (Production)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
CMD ["node", "dist/server.js"]
```

---

📖 **[Read Deployment Guide](DEPLOYMENT.md)**
