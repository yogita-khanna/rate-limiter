# 🛡️ Distributed Rate Limiter: System Design & Implementation

A robust, pluggable distributed rate limiting system built with **Node.js**, **Express**, and **Redis**. This project demonstrates various rate limiting algorithms used in high-scale production environments.

---

## 🏗️ System Architecture

Our system uses a **Strategy Pattern** combined with a **Factory Pattern** to allow switching between different rate limiting algorithms dynamically.

![System Architecture](https://raw.githubusercontent.com/placeholder-link-to-be-provided-by-user/image.png)
*(Refer to local image: `rate_limiter_full_architecture_strategies_v4.png` in artifacts)*

### **Flow of a Request:**
1.  **Client** sends an HTTP request.
2.  **Express Middleware** intercepts the request and identifies the user (via IP/API Key).
3.  **RateLimiterFactory** resolves the configured strategy (e.g., Atomic Sliding Window).
4.  The **Algorithm Engine** executes logic against **Redis** (the centralized source of truth).
5.  If **Allowed**: Middleware calls `next()`.
6.  If **Blocked**: Returns `429 Too Many Requests` with a `Retry-After` header.

---

## 🧠 Supported Algorithms

We have implemented four major rate limiting strategies, each with its own pros and cons:

### 1. Fixed Window Counter
-   **How**: Divides time into fixed buckets (e.g., 10:00-10:01).
-   **Why**: Extremely fast and requires minimal storage.
-   **When to Use**: Simple use cases where small bursts at window edges are acceptable.

### 2. Sliding Window Log
-   **How**: Maintains a log (ZSET) of timestamps for every request.
-   **Why**: Perfectly accurate and prevents bursts at window edges.
-   **When to Use**: When accuracy is critical.

### 3. Atomic Sliding Window (Lua) ⭐
-   **How**: Same as Sliding Window but logic is executed **inside Redis as a Lua Script**.
-   **Why**: Ensures **Atomicity**. Prevents "Race Conditions" where two concurrent requests might bypass the limit.
-   **When to Use**: Highly concurrent distributed systems.

### 4. Token Bucket
-   **How**: A bucket fills with "tokens" at a fixed rate. Requests consume tokens.
-   **Why**: Allows for **controlled bursts** (if the bucket is full) while maintaining a steady average rate.
-   **When to Use**: Standard API rate limiting (e.g., Stripe, GitHub).

---

## 🛠️ Tech Stack & Implementation Details

-   **Node.js & Express**: Provides the API structure and middleware layer.
-   **Redis (ZSET)**: Used for storing request logs/tokens.
    -   `ZREMRANGEBYSCORE`: To clean up old timestamps.
    -   `ZCARD`: To count requests in the current window.
    -   `ZADD`: To add new request timestamps.
-   **Lua Scripting**: Used for multi-step Redis operations to guarantee they run as a single atomic unit.

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Server
```bash
# Default (Atomic Sliding Window)
node src/server.js

# Custom Strategy
LIMITER_TYPE=TOKEN_BUCKET node src/server.js
```

### 3. Testing the Limits
Use the provided shell script to hit the API multiple times and observe headers:
```bash
chmod +x test_headers_v2.sh
./test_headers_v2.sh
```

---

## 📂 Project Structure
```text
├── src/
│   ├── limiter/           # Algorithm implementations
│   │   ├── rateLimiter.js # Strategy Factory
│   │   ├── sliding_window.lua
│   │   └── ...
│   ├── middleware/        # Express middleware logic
│   ├── redis/             # Redis client setup
│   └── server.js          # Entry point & routes
├── test_headers_v2.sh     # Automation test script
└── README.md
```

---

*This project is part of a System Design practice series to understand distributed locks, race conditions, and scalability.*
