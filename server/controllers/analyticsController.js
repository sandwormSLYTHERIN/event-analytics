const analyticsService = require('../services/analyticsService');

const getDateRange = (query) => {
  const endDate = query.endDate || new Date().toISOString();
  const startDate = query.startDate || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  return { startDate, endDate };
};

const analyticsController = {
  async getEventsByType(req, res, next) {
    try {
      const range = getDateRange(req.query);
      const { data, source } = await analyticsService.getEventsByType(range);
      res.json({ success: true, source, data });
    } catch (err) {
      next(err);
    }
  },

  async getTimeSeries(req, res, next) {
    try {
      const range = getDateRange(req.query);
      const granularity = req.query.granularity || 'hour';
      const { data, source } = await analyticsService.getEventTimeSeries({ ...range, granularity });
      res.json({ success: true, source, data });
    } catch (err) {
      next(err);
    }
  },

  async getTopPages(req, res, next) {
    try {
      const range = getDateRange(req.query);
      const limit = parseInt(req.query.limit) || 10;
      const { data, source } = await analyticsService.getTopPages({ ...range, limit });
      res.json({ success: true, source, data });
    } catch (err) {
      next(err);
    }
  },

  async getDeviceBreakdown(req, res, next) {
    try {
      const range = getDateRange(req.query);
      const { data, source } = await analyticsService.getDeviceBreakdown(range);
      res.json({ success: true, source, data });
    } catch (err) {
      next(err);
    }
  },

  async getGeoBreakdown(req, res, next) {
    try {
      const range = getDateRange(req.query);
      const limit = parseInt(req.query.limit) || 20;
      const { data, source } = await analyticsService.getGeoBreakdown({ ...range, limit });
      res.json({ success: true, source, data });
    } catch (err) {
      next(err);
    }
  },

  async getFunnel(req, res, next) {
    try {
      const { steps } = req.body;
      if (!Array.isArray(steps) || steps.length < 2) {
        return res.status(400).json({ success: false, message: 'steps must be an array with at least 2 event types' });
      }
      const range = getDateRange(req.query);
      const { data, source } = await analyticsService.getFunnel({ steps, ...range });
      res.json({ success: true, source, data });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = analyticsController;
