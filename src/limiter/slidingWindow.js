const redis = require("../redis/redisClient");

async function checkSlidingWindow(key, limit = 5, windowMs = 60000) {
    const now = Date.now();
    const windowStart = now - windowMs;

    await redis.zRemRangeByScore(key, 0, windowStart);
    const count = await redis.zCard(key);

    const isAllowed = count < limit;

    if (isAllowed) {
        await redis.zAdd(key, {
            score: now,
            value: `${now}-${Math.random()}`
        });
    }

    // For sliding window, the next "reset" is when the oldest timestamp falls out of the window
    // For simplicity, we can return the current time + windowMs as a rough reset
    return {
        allowed: isAllowed,
        current: count + (isAllowed ? 1 : 0),
        limit,
        remaining: isAllowed ? limit - (count + 1) : 0,
        reset: Math.floor((now + windowMs) / 1000)
    };
}

module.exports = checkSlidingWindow;
