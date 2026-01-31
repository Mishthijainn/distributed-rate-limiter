-- KEYS[1]: rate limit key
-- ARGV[1]: window in milliseconds
-- ARGV[2]: max requests (limit)

local key = KEYS[1]
local windowMs = tonumber(ARGV[1])
local limit = tonumber(ARGV[2])

local current = redis.call("INCR", key)

if current == 1 then
    redis.call("PEXPIRE", key, windowMs)
end

local ttl = redis.call("PTTL", key)

return {current, ttl}
