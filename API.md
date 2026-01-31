# API Documentation

## Overview

The Distributed Rate Limiter service exposes a set of RESTful endpoints. All responses are in JSON format.
Rate limiting information is returned in standard HTTP headers.

## Base URL
\`http://localhost:3000\`

---

## 🛑 Rate Limiting Headers

Every response (success or failure) includes the following headers to help clients manage their request rate:

| Header | Description |
| :--- | :--- |
| \`X-RateLimit-Limit\` | The maximum number of requests allowed in the current window. |
| \`X-RateLimit-Remaining\` | The number of requests remaining in the current window. |
| \`X-RateLimit-Reset\` | The UNIX timestamp (in milliseconds) when the window resets. |

---

## 🔌 Endpoints

### 1. Protected Resource
*Simulates a high-value API endpoint protected by the Token Bucket algorithm.*

- **URL**: \`/api/resource\`
- **Method**: \`GET\`
- **Rate Limit**: 10 requests / 10 seconds (Token Bucket)
- **Auth**: \`x-api-key\` header (optional, defaults to IP-based limit if missing)

#### Request Example
\`\`\`bash
curl -H "x-api-key: my-secret-key" http://localhost:3000/api/resource
\`\`\`

#### Success Response (200 OK)
\`\`\`json
{
  "message": "Resource accessed successfully",
  "timestamp": 1705601234567
}
\`\`\`

#### Error Response (429 Too Many Requests)
\`\`\`json
{
  "error": "Too Many Requests",
  "message": "Rate limit exceeded, please try again later.",
  "retryAfter": "2024-01-18T20:00:05.123Z"
}
\`\`\`

---

### 2. Service Health & Root
*Basic health check.*

- **URL**: \`/\`
- **Method**: \`GET\`
- **Rate Limit**: 100 requests / 1 minute (Fixed Window, IP-based)

#### Response (200 OK)
\`\`\`text
Distributed Rate Limiter Service
\`\`\`

---

### 3. Metrics (Prometheus)
*Exposes system metrics for scraping.*

- **URL**: \`/metrics\`
- **Method**: \`GET\`
- **Format**: Prometheus Text Format

#### Example Output
\`\`\`text
# HELP rate_limit_hits_total Total number of rate limit checks
# TYPE rate_limit_hits_total counter
rate_limit_hits_total{route="/api/resource",status="allowed",algorithm="token-bucket"} 15
rate_limit_hits_total{route="/api/resource",status="blocked",algorithm="token-bucket"} 5

# HELP rate_limit_redis_latency_seconds Latency of Redis operations
# TYPE rate_limit_redis_latency_seconds histogram
rate_limit_redis_latency_seconds_bucket{le="0.001"} 12
...
\`\`\`

---

### 4. Configuration (Simulated)
*Update dynamic configuration.*

- **URL**: \`/api/config\`
- **Method**: \`POST\`

#### Request Body
\`\`\`json
{
  "userId": "123",
  "limit": 50
}
\`\`\`

#### Response
\`\`\`json
{
  "message": "Config updated (simulated)"
}
\`\`\`
