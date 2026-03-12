/**
 * Seed script: Generates realistic synthetic events for testing.
 * Usage: node utils/seed.js [count]
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');
const Event = require('../models/Event');

const EVENT_TYPES = ['page_view', 'click', 'scroll', 'form_submit', 'purchase', 'signup', 'login', 'logout', 'search'];
const DEVICE_TYPES = ['desktop', 'mobile', 'tablet'];
const PAGES = ['/home', '/products', '/about', '/pricing', '/contact', '/blog', '/checkout', '/profile'];
const COUNTRIES = ['US', 'GB', 'DE', 'FR', 'IN', 'CA', 'AU', 'JP', 'BR', 'MX'];
const BROWSERS = ['Chrome', 'Firefox', 'Safari', 'Edge'];
const OS_LIST = ['Windows', 'macOS', 'Android', 'iOS', 'Linux'];

const randomFrom = arr => arr[Math.floor(Math.random() * arr.length)];
const randomDate = (daysBack = 30) => new Date(Date.now() - Math.random() * daysBack * 24 * 60 * 60 * 1000);

const generateEvent = () => ({
  eventId: uuidv4(),
  type: randomFrom(EVENT_TYPES),
  userId: Math.random() > 0.3 ? `user_${Math.floor(Math.random() * 5000)}` : null,
  sessionId: `session_${Math.floor(Math.random() * 10000)}`,
  properties: {
    url: randomFrom(PAGES),
    referrer: Math.random() > 0.5 ? 'https://google.com' : null,
    value: Math.random() > 0.8 ? +(Math.random() * 200).toFixed(2) : undefined,
  },
  device: {
    type: randomFrom(DEVICE_TYPES),
    os: randomFrom(OS_LIST),
    browser: randomFrom(BROWSERS),
  },
  geo: {
    country: randomFrom(COUNTRIES),
    city: 'Unknown',
  },
  timestamp: randomDate(30),
  receivedAt: new Date(),
});

const seed = async (count = 5000) => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log(`✅ Connected to MongoDB`);
  console.log(`🌱 Generating ${count} events...`);

  const BATCH = 500;
  let inserted = 0;
  for (let i = 0; i < count; i += BATCH) {
    const batch = Array.from({ length: Math.min(BATCH, count - i) }, generateEvent);
    try {
      const result = await Event.insertMany(batch, { ordered: false });
      inserted += result.length;
      process.stdout.write(`\r   Inserted ${inserted}/${count}`);
    } catch (err) {
      inserted += err.result?.nInserted || 0;
    }
  }

  console.log(`\n✅ Seed complete: ${inserted} events inserted`);
  await mongoose.disconnect();
};

const count = parseInt(process.argv[2]) || 5000;
seed(count).catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
