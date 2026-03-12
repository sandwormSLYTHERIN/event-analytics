const { v4: uuidv4 } = require('uuid');
const Event = require('../models/Event');
const cacheService = require('./cacheService');
const logger = require('../utils/logger');

const BATCH_SIZE = parseInt(process.env.BULK_INSERT_BATCH_SIZE) || 500;

// In-memory write buffer for batching high-throughput inserts
let writeBuffer = [];
let flushTimer = null;
const FLUSH_INTERVAL_MS = 2000; // flush every 2 seconds

/**
 * Normalize raw event payload into the Event schema shape.
 */
const normalizeEvent = (raw) => ({
  eventId: raw.eventId || uuidv4(),
  type: raw.type,
  userId: raw.userId || null,
  sessionId: raw.sessionId || uuidv4(),
  properties: raw.properties || {},
  device: raw.device || { type: 'unknown' },
  geo: raw.geo || {},
  timestamp: raw.timestamp ? new Date(raw.timestamp) : new Date(),
  receivedAt: new Date(),
});

/**
 * Flush the write buffer to MongoDB via bulk insert.
 */
const flushBuffer = async () => {
  if (writeBuffer.length === 0) return;

  const batch = writeBuffer.splice(0, BATCH_SIZE);
  try {
    const result = await Event.insertMany(batch, {
      ordered: false,       // continue on duplicate key errors
      rawResult: true,
    });
    logger.info(`Bulk insert: ${result.insertedCount} events written`);

    // Invalidate aggregation caches since new data arrived
    await cacheService.invalidatePattern('analytics:*');
    await cacheService.invalidatePattern('metrics:*');
  } catch (err) {
    if (err.code === 11000) {
      // Partial success — duplicates skipped
      logger.warn(`Bulk insert had ${err.writeErrors?.length || 0} duplicate key errors (skipped)`);
    } else {
      logger.error(`Bulk insert failed: ${err.message}`);
      // Re-queue failed events (simple retry)
      writeBuffer.unshift(...batch);
    }
  }
};

/**
 * Schedule periodic flush.
 */
const startFlushScheduler = () => {
  if (flushTimer) return;
  flushTimer = setInterval(flushBuffer, FLUSH_INTERVAL_MS);
  logger.info(`Event flush scheduler started (every ${FLUSH_INTERVAL_MS}ms)`);
};
startFlushScheduler();

const eventService = {
  /**
   * Ingest a single event (buffered).
   */
  async ingestOne(rawEvent) {
    const event = normalizeEvent(rawEvent);
    writeBuffer.push(event);
    if (writeBuffer.length >= BATCH_SIZE) {
      await flushBuffer();
    }
    return event;
  },

  /**
   * Ingest a batch of events directly (used by the /batch endpoint).
   */
  async ingestBatch(rawEvents) {
    const events = rawEvents.map(normalizeEvent);

    // Process in chunks of BATCH_SIZE
    const results = [];
    for (let i = 0; i < events.length; i += BATCH_SIZE) {
      const chunk = events.slice(i, i + BATCH_SIZE);
      try {
        const result = await Event.insertMany(chunk, { ordered: false, rawResult: true });
        results.push({ inserted: result.insertedCount, errors: 0 });
      } catch (err) {
        const insertedCount = err.result?.nInserted || 0;
        results.push({ inserted: insertedCount, errors: err.writeErrors?.length || chunk.length });
      }
    }

    await cacheService.invalidatePattern('analytics:*');
    await cacheService.invalidatePattern('metrics:*');

    return {
      total: events.length,
      results,
      insertedTotal: results.reduce((s, r) => s + r.inserted, 0),
    };
  },

  /**
   * Query recent events with filters.
   */
  async queryEvents({ type, userId, sessionId, startDate, endDate, limit = 100, skip = 0 }) {
    const filter = {};
    if (type) filter.type = type;
    if (userId) filter.userId = userId;
    if (sessionId) filter.sessionId = sessionId;
    if (startDate || endDate) {
      filter.timestamp = {};
      if (startDate) filter.timestamp.$gte = new Date(startDate);
      if (endDate) filter.timestamp.$lte = new Date(endDate);
    }

    const [events, total] = await Promise.all([
      Event.find(filter).sort({ timestamp: -1 }).skip(skip).limit(limit).lean(),
      Event.countDocuments(filter),
    ]);

    return { events, total, limit, skip };
  },

  /**
   * Force a flush (useful for graceful shutdown).
   */
  async forceFlush() {
    clearInterval(flushTimer);
    flushTimer = null;
    await flushBuffer();
  },
};

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received — flushing event buffer...');
  await eventService.forceFlush();
});

module.exports = eventService;
