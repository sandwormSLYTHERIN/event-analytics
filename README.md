# EventFlow — Real-Time Event Analytics Engine

> MERN stack analytics backend with Redis caching, MongoDB bulk indexing, and a React dashboard.

## Architecture

```
event-analytics/
├── server/                        # Node.js + Express API
│   ├── config/
│   │   ├── db.js                  # MongoDB connection (Mongoose, pool size 20)
│   │   └── redis.js               # Redis client with reconnect strategy
│   ├── models/
│   │   ├── Event.js               # Event schema with 6 compound indexes + TTL
│   │   └── Aggregation.js         # Pre-computed hourly/daily aggregations
│   ├── services/
│   │   ├── eventService.js        # Write buffer → bulk insertMany (500/batch, 2s flush)
│   │   ├── analyticsService.js    # MongoDB aggregation pipelines + cache-aside
│   │   ├── metricsService.js      # Realtime & daily metrics with Redis cache
│   │   └── cacheService.js        # Redis wrapper (get/set/del/invalidatePattern)
│   ├── controllers/
│   │   ├── eventController.js
│   │   ├── analyticsController.js
│   │   └── metricsController.js
│   ├── middleware/
│   │   ├── validateEvent.js       # Joi schema validation
│   │   ├── rateLimiter.js         # 1000 req/min per IP
│   │   └── errorHandler.js        # Centralized error handling
│   ├── routes/
│   │   ├── events.js
│   │   ├── analytics.js
│   │   ├── metrics.js
│   │   └── health.js
│   └── utils/
│       ├── logger.js              # Winston (console + file)
│       └── seed.js                # Generate synthetic test data
│
└── client/                        # React 18 dashboard
    └── src/
        ├── api/index.js           # Axios API client
        ├── hooks/useAnalytics.js  # Data fetching hooks with auto-refresh
        ├── components/
        │   ├── layout/Layout.js   # Sidebar + health indicators
        │   ├── dashboard/         # StatCard
        │   └── charts/            # TimeSeriesChart, DonutChart, BarChart
        └── pages/
            ├── Dashboard.js       # Live stats grid
            ├── Analytics.js       # Time range analysis
            ├── Events.js          # Event browser with filters
            └── Ingest.js          # API tester + reference
```

## Key Design Decisions

### High-Throughput Ingestion
Events are buffered in-memory and flushed to MongoDB every 2 seconds using `insertMany` with `ordered: false`. This allows the API to return a `202 Accepted` immediately while batching DB writes for efficiency. Batch size caps at 500 events per insert.

### Redis Caching Strategy
Cache-aside pattern via `cacheService.getOrSet()`:
- Realtime metrics: 60s TTL
- Analytics aggregations: 5min TTL
- System/geo stats: 1hr TTL
- Cache is pattern-invalidated (`analytics:*`, `metrics:*`) after any bulk insert

### MongoDB Indexes
The `Event` collection uses 6 targeted indexes:
1. `eventId` — unique, for deduplication
2. `{ type, timestamp }` — most common filter
3. `{ userId, timestamp }` — user journey queries
4. `{ sessionId, timestamp }` — session analysis
5. `{ properties.url, timestamp }` — page analytics
6. `{ receivedAt }` — TTL index, auto-deletes after 90 days

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB 6+
- Redis 7+

### Local Development

```bash
# 1. Clone and install all dependencies
npm run install:all

# 2. Configure environment
cp server/.env.example server/.env
# Edit server/.env with your MongoDB URI and Redis settings

# 3. Start everything
npm run dev
# Server: http://localhost:5000
# Client: http://localhost:3000

# 4. (Optional) Seed test data
cd server && node utils/seed.js 10000
```

### Docker

```bash
docker-compose up --build
# App: http://localhost:3000
# API: http://localhost:5000
```

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/events` | Ingest single event (buffered, returns 202) |
| POST | `/api/events/batch` | Bulk ingest up to 10,000 events |
| GET | `/api/events` | Query events (type, userId, sessionId, date range) |
| GET | `/api/analytics/by-type` | Event counts by type |
| GET | `/api/analytics/timeseries` | Volume over time (granularity: hour/day) |
| GET | `/api/analytics/top-pages` | Top URLs by event count |
| GET | `/api/analytics/devices` | Device breakdown |
| GET | `/api/analytics/geo` | Geographic breakdown |
| POST | `/api/analytics/funnel` | Multi-step funnel analysis |
| GET | `/api/metrics/realtime` | Stats for last N minutes |
| GET | `/api/metrics/daily` | Daily summary |
| GET | `/api/metrics/system` | System stats |
| GET | `/api/health` | MongoDB + Redis health |

## Performance Targets

| Metric | Target |
|--------|--------|
| Single event ingestion latency | < 5ms (buffered) |
| Analytics dashboard response (cached) | < 50ms |
| Analytics dashboard response (cold) | < 800ms |
| Bulk insert throughput | 50k+ events/day |
| Max batch size | 10,000 events |
