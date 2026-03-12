const Event = require('../models/Event');
const cacheService = require('./cacheService');

const metricsService = {
  /**
   * Real-time summary stats for the last N minutes.
   */
  async getRealtimeStats(windowMinutes = 5) {
    const cacheKey = `metrics:realtime:${windowMinutes}`;
    const since = new Date(Date.now() - windowMinutes * 60 * 1000);

    return cacheService.getOrSet(
      cacheKey,
      async () => {
        const [total, byType, uniqueSessions] = await Promise.all([
          Event.countDocuments({ timestamp: { $gte: since } }),
          Event.aggregate([
            { $match: { timestamp: { $gte: since } } },
            { $group: { _id: '$type', count: { $sum: 1 } } },
            { $project: { type: '$_id', count: 1, _id: 0 } },
          ]),
          Event.distinct('sessionId', { timestamp: { $gte: since } }),
        ]);

        return {
          windowMinutes,
          since,
          totalEvents: total,
          eventsPerMinute: +(total / windowMinutes).toFixed(2),
          uniqueSessions: uniqueSessions.length,
          byType,
        };
      },
      cacheService.TTL.short // 60s cache for near-realtime
    );
  },

  /**
   * Daily summary for a specific date (defaults to today).
   */
  async getDailySummary(date) {
    const targetDate = date ? new Date(date) : new Date();
    const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

    const cacheKey = `metrics:daily:${startOfDay.toISOString().split('T')[0]}`;
    const isToday = startOfDay.toDateString() === new Date().toDateString();

    return cacheService.getOrSet(
      cacheKey,
      async () => {
        const match = { timestamp: { $gte: startOfDay, $lte: endOfDay } };
        const [total, uniqueUsers, uniqueSessions, byType] = await Promise.all([
          Event.countDocuments(match),
          Event.distinct('userId', { ...match, userId: { $ne: null } }),
          Event.distinct('sessionId', match),
          Event.aggregate([
            { $match: match },
            { $group: { _id: '$type', count: { $sum: 1 } } },
            { $project: { type: '$_id', count: 1, _id: 0 } },
          ]),
        ]);

        return {
          date: startOfDay.toISOString().split('T')[0],
          totalEvents: total,
          uniqueUsers: uniqueUsers.length,
          uniqueSessions: uniqueSessions.length,
          byType,
        };
      },
      isToday ? cacheService.TTL.short : cacheService.TTL.long
    );
  },

  /**
   * Overall system stats.
   */
  async getSystemStats() {
    const cacheKey = 'metrics:system';
    return cacheService.getOrSet(
      cacheKey,
      async () => {
        const [totalEvents, oldestEvent, newestEvent] = await Promise.all([
          Event.estimatedDocumentCount(),
          Event.findOne().sort({ timestamp: 1 }).select('timestamp').lean(),
          Event.findOne().sort({ timestamp: -1 }).select('timestamp').lean(),
        ]);

        return {
          totalEvents,
          oldestEvent: oldestEvent?.timestamp || null,
          newestEvent: newestEvent?.timestamp || null,
          collectionSizeEstimate: totalEvents,
        };
      },
      cacheService.TTL.medium
    );
  },
};

module.exports = metricsService;
