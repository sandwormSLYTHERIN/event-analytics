const express = require('express');
const router = express.Router();
const metricsController = require('../controllers/metricsController');

// GET /api/metrics/realtime?window=5
router.get('/realtime', metricsController.getRealtimeStats);

// GET /api/metrics/daily?date=2024-01-15
router.get('/daily', metricsController.getDailySummary);

// GET /api/metrics/system
router.get('/system', metricsController.getSystemStats);

module.exports = router;
