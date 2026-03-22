const express = require("express");
const rateLimitMiddleware = require("./middleware/rateLimitMiddleware");

const app = express();
const PORT = process.env.PORT || 3000;

// Phase 5: Dynamic Configuration
// Apply a generous global limit (e.g., 10 per minute)
app.use(rateLimitMiddleware({ limit: 10, windowMs: 60000, keyPrefix: "global" }));

app.get("/", (req, res) => {
    res.json({
        message: "Welcome to the Rate Limited API!",
        instructions: "Try hitting this endpoint more than 10 times in a minute (global limit)."
    });
});

// Stricter limit for sensitive data (e.g., 2 per minute)
app.get("/api/data", rateLimitMiddleware({ limit: 2, windowMs: 60000, keyPrefix: "api-data" }), (req, res) => {
    res.json({
        data: "Sensitive data protected by a stricter rate limit (2 requests/min).",
        timestamp: new Date().toISOString()
    });
});

app.listen(PORT, () => {
    console.log(`
🚀 Rate Limiter Server Running
📍 URL: http://localhost:${PORT}
🛠️  Strategy: ${process.env.LIMITER_TYPE || "ATOMIC_SLIDING_WINDOW"}
🌍 Global Limit: 10 req/min
🔒 API Data Limit: 2 req/min
    `);
});
