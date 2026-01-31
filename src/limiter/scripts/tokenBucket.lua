-- KEYS[1]: rate limit key
-- ARGV[1]: capacity (max tokens)
-- ARGV[2]: refill rate (tokens per millisecond)
-- ARGV[3]: current timestamp (ms)
-- ARGV[4]: requested tokens (default 1)
-- ARGV[5]: key TTL (ms)

local key = KEYS[1]
local capacity = tonumber(ARGV[1])
local refill_rate = tonumber(ARGV[2])
local now = tonumber(ARGV[3])
local requested = tonumber(ARGV[4]) or 1
local ttl = tonumber(ARGV[5]) or 60000

local data = redis.call("HMGET", key, "tokens", "last_refilled")
local tokens = tonumber(data[1])
local last_refilled = tonumber(data[2])

if tokens == nil then
  tokens = capacity
  last_refilled = now
end

local delta = math.max(0, now - last_refilled)
local filled_tokens = tokens + (delta * refill_rate)

if filled_tokens > capacity then
  filled_tokens = capacity
end

local allowed = 0
if filled_tokens >= requested then
  filled_tokens = filled_tokens - requested
  allowed = 1
end

-- Update state
redis.call("HMSET", key, "tokens", filled_tokens, "last_refilled", now)
redis.call("PEXPIRE", key, ttl)

return {allowed, filled_tokens}
