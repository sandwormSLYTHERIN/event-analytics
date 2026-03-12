const { createClient } = require('redis');
const logger = require('../utils/logger');

let redisClient = null;

const connectRedis = async () => {
  try {
    redisClient = createClient({
      socket: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT) || 6379,
        reconnectStrategy: retries => Math.min(retries * 100, 3000),
      },
      password: process.env.REDIS_PASSWORD || undefined,
    });

    redisClient.on('error', err => logger.error(`Redis error: ${err.message}`));
    redisClient.on('connect', () => logger.info('✅ Redis connected'));
    redisClient.on('reconnecting', () => logger.warn('Redis reconnecting...'));

    await redisClient.connect();
  } catch (error) {
    logger.error(`Redis connection failed: ${error.message}`);
    logger.warn('Continuing without Redis cache — performance may be degraded');
  }
};

const getRedisClient = () => redisClient;

const isRedisAvailable = () => redisClient && redisClient.isOpen;

module.exports = connectRedis;
module.exports.getRedisClient = getRedisClient;
module.exports.isRedisAvailable = isRedisAvailable;
