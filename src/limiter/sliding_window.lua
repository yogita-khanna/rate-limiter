-- sliding_window.lua
-- KEYS[1]: The rate limit key (e.g., rate_limit:user123)
-- ARGV[1]: Current timestamp
-- ARGV[2]: Window size in milliseconds
-- ARGV[3]: Maximum allowed requests
-- ARGV[4]: Random value to make member unique

local key = KEYS[1]
local now = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
local unique_val = ARGV[4]

local window_start = now - window

-- 1. Remove old timestamps
redis.call('ZREMRANGEBYSCORE', key, 0, window_start)

-- 2. Count current timestamps
local count = redis.call('ZCARD', key)

-- 3. Check limit
local allowed = 0
if count < limit then
    -- 4. Add current timestamp
    redis.call('ZADD', key, now, unique_val)
    count = count + 1
    allowed = 1
end

return {allowed, count}
