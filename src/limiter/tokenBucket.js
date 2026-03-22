const redis = require("../redis/redisClient");

/**
 * Token Bucket Rate Limiter
 * 
 * Logic: 
 * 1. Each user has a 'bucket' of a certain capacity.
 * 2. Tokens are added to the bucket at a fixed rate over time.
 * 3. Each request consumes one token.
 * 4. If the bucket is empty, the request is rejected.
 * 
 * Pros: Smoother than Fixed Window, handles bursts up to capacity.
 */
async function checkTokenBucket(key, limit = 5, windowMs = 60000) {
    const now = Date.now();
    
    // For Token Bucket, 'limit' is the capacity
    // 'refillRate' is capacity / windowMs tokens per millisecond
    const capacity = limit;
    const refillRate = capacity / windowMs;

    try {
        // We use a hash in Redis to store [tokens, last_refill_time]
        // Note: For production distributed accuracy, this should also be in LUA
        // But for learning Phase 4 patterns, we'll implement the logic in JS
        
        let bucket = await getBucket(key);
        
        if (!bucket) {
            bucket = { tokens: capacity, lastRefill: now };
        } else {
            // Refill tokens based on time passed
            const elapsed = now - bucket.lastRefill;
            const tokensToAdd = elapsed * refillRate;
            bucket.tokens = Math.min(capacity, bucket.tokens + tokensToAdd);
            bucket.lastRefill = now;
        }

        const isAllowed = bucket.tokens >= 1;
        if (isAllowed) {
            bucket.tokens -= 1;
        }

        await saveBucket(key, bucket, windowMs);

        return {
            allowed: isAllowed,
            current: Math.floor(capacity - bucket.tokens),
            limit: capacity,
            remaining: Math.floor(bucket.tokens),
            reset: Math.floor((now + (1 / refillRate)) / 1000) // Time until next token
        };
    } catch (err) {
        console.error("Token Bucket Error:", err);
        return { allowed: true, limit, remaining: limit }; // Fail open
    }
}

// Helper to handle both real redis and mock
async function getBucket(key) {
    if (typeof redis.hGetAll === 'function') {
        const data = await redis.hGetAll(key);
        if (!data || Object.keys(data).length === 0) return null;
        return { tokens: parseFloat(data.tokens), lastRefill: parseInt(data.lastRefill) };
    } else {
        // Simple mock behavior if hGetAll isn't in our current mock wrapper
        return null; 
    }
}

async function saveBucket(key, bucket, windowMs) {
    if (typeof redis.hSet === 'function') {
        await redis.hSet(key, {
            tokens: bucket.tokens.toString(),
            lastRefill: bucket.lastRefill.toString()
        });
        // Set expiry to windowMs to clean up inactive users
        await redis.expire(key, Math.ceil(windowMs / 1000));
    }
}

module.exports = checkTokenBucket;
