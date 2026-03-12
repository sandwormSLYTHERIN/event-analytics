const Event = require('../models/Event');
const cacheService = require('./cacheService');
const logger = require('../utils/logger');

const analyticsService = {
  /**
   * Get event counts grouped by type over a time range.
   */
  async getEventsByType({ startDate, endDate }) {
    const cacheKey = `analytics:by_type:${startDate}:${endDate}`;

    return cacheService.getOrSet(
      cacheKey,
      async () => {
        const match = buildDateMatch(startDate, endDate);
        return Event.aggregate([
          { $match: match },
          { $group: { _id: '$type', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $project: { type: '$_id', count: 1, _id: 0 } },
        ]);
      },
      cacheService.TTL.medium
    );
  },

  /**
   * Get event volume over time (hourly or daily buckets).
   */
  async getEventTimeSeries({ startDate, endDate, granularity = 'hour' }) {
    const cacheKey = `analytics:timeseries:${granularity}:${startDate}:${endDate}`;

    const dateFormat = granularity === 'hour'
      ? { year: { $year: '$timestamp' }, month: { $month: '$timestamp' }, day: { $dayOfMonth: '$timestamp' }, hour: { $hour: '$timestamp' } }
      : { year: { $year: '$timestamp' }, month: { $month: '$timestamp' }, day: { $dayOfMonth: '$timestamp' } };

    return cacheService.getOrSet(
      cacheKey,
      async () => {
        const match = buildDateMatch(startDate, endDate);
        return Event.aggregate([
          { $match: match },
          {
            $group: {
              _id: dateFormat,
              count: { $sum: 1 },
              uniqueUsers: { $addToSet: '$userId' },
              uniqueSessions: { $addToSet: '$sessionId' },
            },
          },
          {
            $project: {
              _id: 0,
              period: '$_id',
              count: 1,
              uniqueUsers: { $size: '$uniqueUsers' },
              uniqueSessions: { $size: '$uniqueSessions' },
            },
          },
          { $sort: { 'period.year': 1, 'period.month': 1, 'period.day': 1, 'period.hour': 1 } },
        ]);
      },
      cacheService.TTL.short
    );
  },

  /**
   * Get top pages/URLs by event count.
   */
  async getTopPages({ startDate, endDate, limit = 10 }) {
    const cacheKey = `analytics:top_pages:${startDate}:${endDate}:${limit}`;

    return cacheService.getOrSet(
      cacheKey,
      async () => {
        const match = { ...buildDateMatch(startDate, endDate), 'properties.url': { $exists: true, $ne: null } };
        return Event.aggregate([
          { $match: match },
          { $group: { _id: '$properties.url', count: { $sum: 1 }, uniqueUsers: { $addToSet: '$userId' } } },
          { $project: { url: '$_id', count: 1, uniqueUsers: { $size: '$uniqueUsers' }, _id: 0 } },
          { $sort: { count: -1 } },
          { $limit: limit },
        ]);
      },
      cacheService.TTL.medium
    );
  },

  /**
   * Get device breakdown.
   */
  async getDeviceBreakdown({ startDate, endDate }) {
    const cacheKey = `analytics:devices:${startDate}:${endDate}`;

    return cacheService.getOrSet(
      cacheKey,
      async () => {
        const match = buildDateMatch(startDate, endDate);
        return Event.aggregate([
          { $match: match },
          { $group: { _id: '$device.type', count: { $sum: 1 } } },
          { $project: { device: '$_id', count: 1, _id: 0 } },
          { $sort: { count: -1 } },
        ]);
      },
      cacheService.TTL.medium
    );
  },

  /**
   * Get geographic breakdown by country.
   */
  async getGeoBreakdown({ startDate, endDate, limit = 20 }) {
    const cacheKey = `analytics:geo:${startDate}:${endDate}:${limit}`;

    return cacheService.getOrSet(
      cacheKey,
      async () => {
        const match = { ...buildDateMatch(startDate, endDate), 'geo.country': { $exists: true, $ne: null } };
        return Event.aggregate([
          { $match: match },
          { $group: { _id: '$geo.country', count: { $sum: 1 } } },
          { $project: { country: '$_id', count: 1, _id: 0 } },
          { $sort: { count: -1 } },
          { $limit: limit },
        ]);
      },
      cacheService.TTL.long
    );
  },

  /**
   * Get user funnel: ordered event types and their completion counts.
   */
  async getFunnel({ steps, startDate, endDate }) {
    const cacheKey = `analytics:funnel:${steps.join('-')}:${startDate}:${endDate}`;

    return cacheService.getOrSet(
      cacheKey,
      async () => {
        const match = { ...buildDateMatch(startDate, endDate), type: { $in: steps } };
        const results = await Event.aggregate([
          { $match: match },
          { $group: { _id: { type: '$type', userId: '$userId' } } },
          { $group: { _id: '$_id.type', count: { $sum: 1 } } },
          { $project: { type: '$_id', count: 1, _id: 0 } },
        ]);

        // Map results back to ordered steps
        const countMap = Object.fromEntries(results.map(r => [r.type, r.count]));
        return steps.map(step => ({ step, count: countMap[step] || 0 }));
      },
      cacheService.TTL.medium
    );
  },
};

/** Build a MongoDB $match stage for a date range */
function buildDateMatch(startDate, endDate) {
  const match = {};
  if (startDate || endDate) {
    match.timestamp = {};
    if (startDate) match.timestamp.$gte = new Date(startDate);
    if (endDate) match.timestamp.$lte = new Date(endDate);
  }
  return match;
}

module.exports = analyticsService;
