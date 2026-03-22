const fixedWindow = require("./fixedWindow");
const slidingWindow = require("./slidingWindow");
const atomicSlidingWindow = require("./atomicSlidingWindow");
const tokenBucket = require("./tokenBucket");

/**
 * Strategy Pattern:
 * We have different 'strategies' for rate limiting. 
 * They all share the same async function signature: (userId, limit, windowMs) => boolean
 */
const STRATEGIES = {
    FIXED_WINDOW: fixedWindow,
    SLIDING_WINDOW: slidingWindow,
    ATOMIC_SLIDING_WINDOW: atomicSlidingWindow,
    TOKEN_BUCKET: tokenBucket
};

/**
 * Factory Pattern:
 * Decouples the creation of the rate limiter from its consumption.
 */
class RateLimiterFactory {
    static create(type) {
        const strategy = STRATEGIES[type.toUpperCase()];
        if (!strategy) {
            throw new Error(`Unknown Rate Limiter Strategy: ${type}`);
        }
        return strategy;
    }
}

module.exports = RateLimiterFactory;
