const redis = require("../redis/redisClient");
const fs = require("fs");
const path = require("path");

const luaScript = fs.readFileSync(path.join(__dirname, "sliding_window.lua"), "utf8");

/**
 * Atomic Sliding Window Rate Limiter 
 * 
 * Logic: Executes the logic in a Redis Lua script to ensure atomicity.
 * 
 * Pros: Distributed safe, perfectly accurate even under high concurrent load.
 * Cons: Requires Redis server with scripting support.
 */
async function checkAtomicSlidingWindow(key, limit = 5, windowMs = 60000) {
    const now = Date.now();
    const uniqueVal = `${now}-${Math.random()}`;

    // Note: In real Redis v4, we use .eval() or define the script once
    // Since we're in a learning environment, showing the logic is key.
    
    try {
        // If it's a real redis client
        if (typeof redis.eval === 'function') {
            const [allowed, count] = await redis.eval(luaScript, {
                keys: [key],
                arguments: [now.toString(), windowMs.toString(), limit.toString(), uniqueVal]
            });
            
            const isAllowed = allowed === 1;
            
            return {
                allowed: isAllowed,
                current: count,
                limit,
                remaining: limit - count,
                reset: Math.floor((now + windowMs) / 1000)
            };
        } else {
            // Fallback for mock environment - we simulate atomicity by wrapping
            // (In reality, node is single threaded so this is locally atomic anyway)
            console.log("⚠️ Simulating Lua Atomicity in Mock environment");
            return await require("./slidingWindow")(key, limit, windowMs);
        }
    } catch (err) {
        console.error("Rate Limiter Lua Error:", err);
        // Fail open with a valid object structure
        return { allowed: true, current: 0, limit, remaining: limit, reset: 0 };
    }
}

module.exports = checkAtomicSlidingWindow;
