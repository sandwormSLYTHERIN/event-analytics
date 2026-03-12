const metricsService = require('../services/metricsService');

const metricsController = {
  async getRealtimeStats(req, res, next) {
    try {
      const window = parseInt(req.query.window) || 5;
      const { data, source } = await metricsService.getRealtimeStats(window);
      res.json({ success: true, source, data });
    } catch (err) {
      next(err);
    }
  },

  async getDailySummary(req, res, next) {
    try {
      const { data, source } = await metricsService.getDailySummary(req.query.date);
      res.json({ success: true, source, data });
    } catch (err) {
      next(err);
    }
  },

  async getSystemStats(req, res, next) {
    try {
      const { data, source } = await metricsService.getSystemStats();
      res.json({ success: true, source, data });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = metricsController;
