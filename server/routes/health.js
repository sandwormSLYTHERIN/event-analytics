const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { isRedisAvailable } = require('../config/redis');

router.get('/', async (req, res) => {
  const mongoStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  const redisStatus = isRedisAvailable() ? 'connected' : 'unavailable';

  const status = mongoStatus === 'connected' ? 'ok' : 'degraded';

  res.status(status === 'ok' ? 200 : 503).json({
    status,
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    services: {
      mongodb: mongoStatus,
      redis: redisStatus,
    },
    memory: process.memoryUsage(),
  });
});

module.exports = router;
