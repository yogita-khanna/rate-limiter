const redis = require("redis");
// Use redis-mock for demonstration purposes if no real redis is available
const redisMock = require("redis-mock");

let client;

if (process.env.USE_REAL_REDIS === "true") {
    client = redis.createClient({
        url: process.env.REDIS_URL || 'redis://localhost:6379'
    });
    
    client.on('error', (err) => console.error('Redis Client Error', err));
    client.connect().catch(console.error);
} else {
    // redis-mock has a different API than the modern redis v4 client. 
    // We'll use a simple wrapper to make it feel like the modern client.
    const mockInstance = redisMock.createClient();
    
    // Promisify mock methods to match v4 client behavior
    client = {
        zRemRangeByScore: (key, min, max) => new Promise((res) => mockInstance.zremrangebyscore(key, min, max, (err, val) => res(val))),
        zCard: (key) => new Promise((res) => mockInstance.zcard(key, (err, val) => res(val))),
        zAdd: (key, member) => new Promise((res) => {
            // member is { score, value } in v4, mock takes separate args
            mockInstance.zadd(key, member.score, member.value, (err, val) => res(val));
        }),
        multi: () => mockInstance.multi(),
        hSet: (key, obj) => new Promise((res) => {
            // Redis v4 takes an object, mock takes field/value pairs or hmset
            mockInstance.hmset(key, obj, (err, val) => res(val));
        }),
        hGetAll: (key) => new Promise((res) => mockInstance.hgetall(key, (err, val) => res(val))),
        expire: (key, seconds) => new Promise((res) => mockInstance.expire(key, seconds, (err, val) => res(val))),
        connect: () => Promise.resolve(),
        on: () => {}
    };
    
    console.log("⚠️ Using Redis Mock for Phase 2");
}

module.exports = client;
