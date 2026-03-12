const { getRedisClient, isRedisAvailable } = require('../config/redis');
const logger = require('../utils/logger');

const DEFAULT_TTL = {
  short: parseInt(process.env.CACHE_TTL_SHORT) || 60,       // 1 min
  medium: parseInt(process.env.CACHE_TTL_MEDIUM) || 300,    // 5 min
  long: parseInt(process.env.CACHE_TTL_LONG) || 3600,       // 1 hr
};

const cacheService = {
  /**
   * Get a cached value by key.
   * Returns parsed JSON or null if not found / Redis unavailable.
   */
  async get(key) {
    if (!isRedisAvailable()) return null;
    try {
      const data = await getRedisClient().get(key);
      return data ? JSON.parse(data) : null;
    } catch (err) {
      logger.warn(`Cache GET error [${key}]: ${err.message}`);
      return null;
    }
  },

  /**
   * Set a cached value with a TTL.
   * @param {string} key
   * @param {*} value  - Will be JSON-stringified
   * @param {number} ttl - seconds (default: medium)
   */
  async set(key, value, ttl = DEFAULT_TTL.medium) {
    if (!isRedisAvailable()) return false;
    try {
      await getRedisClient().setEx(key, ttl, JSON.stringify(value));
      return true;
    } catch (err) {
      logger.warn(`Cache SET error [${key}]: ${err.message}`);
      return false;
    }
  },

  /**
   * Delete one or more keys (supports glob pattern via SCAN+DEL).
   */
  async del(key) {
    if (!isRedisAvailable()) return false;
    try {
      await getRedisClient().del(key);
      return true;
    } catch (err) {
      logger.warn(`Cache DEL error [${key}]: ${err.message}`);
      return false;
    }
  },

  /**
   * Invalidate all keys matching a prefix pattern.
   */
  async invalidatePattern(pattern) {
    if (!isRedisAvailable()) return 0;
    try {
      const client = getRedisClient();
      let cursor = 0;
      let deleted = 0;
      do {
        const result = await client.scan(cursor, { MATCH: pattern, COUNT: 100 });
        cursor = result.cursor;
        if (result.keys.length > 0) {
          await client.del(result.keys);
          deleted += result.keys.length;
        }
      } while (cursor !== 0);
      return deleted;
    } catch (err) {
      logger.warn(`Cache pattern invalidation error [${pattern}]: ${err.message}`);
      return 0;
    }
  },

  /**
   * Cache-aside helper: try cache first, fall back to loader fn, then cache result.
   */
  async getOrSet(key, loaderFn, ttl = DEFAULT_TTL.medium) {
    const cached = await this.get(key);
    if (cached !== null) {
      return { data: cached, source: 'cache' };
    }
    const data = await loaderFn();
    await this.set(key, data, ttl);
    return { data, source: 'db' };
  },

  TTL: DEFAULT_TTL,
};

module.exports = cacheService;
