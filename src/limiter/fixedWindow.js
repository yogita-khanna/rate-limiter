const storage = new Map();

async function checkFixedWindow(key, limit = 5, windowMs = 60000) {
    const now = Date.now();
    const userData = storage.get(key) || { count: 0, startTime: now };

    if (now - userData.startTime > windowMs) {
        userData.count = 1;
        userData.startTime = now;
    } else {
        userData.count++;
    }

    storage.set(userId, userData);

    const resetTime = userData.startTime + windowMs;

    return {
        allowed: userData.count <= limit,
        current: userData.count,
        limit,
        remaining: Math.max(0, limit - userData.count),
        reset: Math.floor(resetTime / 1000) // Epoch seconds
    };
}

module.exports = checkFixedWindow;
