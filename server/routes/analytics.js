const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');

// GET /api/analytics/by-type
router.get('/by-type', analyticsController.getEventsByType);

// GET /api/analytics/timeseries
router.get('/timeseries', analyticsController.getTimeSeries);

// GET /api/analytics/top-pages
router.get('/top-pages', analyticsController.getTopPages);

// GET /api/analytics/devices
router.get('/devices', analyticsController.getDeviceBreakdown);

// GET /api/analytics/geo
router.get('/geo', analyticsController.getGeoBreakdown);

// POST /api/analytics/funnel
router.post('/funnel', analyticsController.getFunnel);

module.exports = router;
