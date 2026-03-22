const RateLimiterFactory = require("../limiter/rateLimiter");

const LIMITER_TYPE = process.env.LIMITER_TYPE || "ATOMIC_SLIDING_WINDOW";
const checkRateLimit = RateLimiterFactory.create(LIMITER_TYPE);

/**
 * Express Middleware Factory for Rate Limiting
 * Allows for route-specific limits.
 * 
 * @param {Object} options 
 * @param {number} options.limit - Max requests in window
 * @param {number} options.windowMs - Window size in milliseconds
 */
function createRateLimitMiddleware(options = {}) {
    const limit = options.limit || 5;
    const windowMs = options.windowMs || 60000;
    const keyPrefix = options.keyPrefix || "global";

    return async function(req, res, next) {
        const userIdentifier = req.ip || "anonymous";
        const key = `${keyPrefix}:${userIdentifier}`;

        try {
            // Standard interface: returns { allowed, current, limit, remaining, reset }
            const result = await checkRateLimit(key, limit, windowMs);

            // Set production-standard headers
            res.set({
                "X-RateLimit-Limit": result.limit,
                "X-RateLimit-Remaining": result.remaining,
                "X-RateLimit-Reset": result.reset
            });

            if (!result.allowed) {
                // Phase 5: Observability
                console.error(`[RateLimit] BLOCK: user=${userIdentifier} route=${req.originalUrl} limit=${result.limit} current=${result.current}`);
                
                return res.status(429).json({
                    status: "error",
                    message: "Too many requests. Please try again later.",
                    retryAfter: result.reset - Math.floor(Date.now() / 1000)
                });
            }

            next();
        } catch (err) {
            console.error("[RateLimit] Error in middleware:", err);
            next(); // Fail open
        }
    };
}

module.exports = createRateLimitMiddleware;
