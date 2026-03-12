const mongoose = require('mongoose');

// Pre-computed hourly aggregations for fast dashboard queries
const aggregationSchema = new mongoose.Schema(
  {
    period: {
      type: String,
      required: true,
      enum: ['hourly', 'daily', 'weekly', 'monthly'],
      index: true,
    },
    periodStart: {
      type: Date,
      required: true,
      index: true,
    },
    eventType: {
      type: String,
      index: true,
      default: '__all__', // special value meaning all event types combined
    },
    metrics: {
      totalEvents: { type: Number, default: 0 },
      uniqueUsers: { type: Number, default: 0 },
      uniqueSessions: { type: Number, default: 0 },
      // device breakdown
      deviceBreakdown: {
        desktop: { type: Number, default: 0 },
        mobile: { type: Number, default: 0 },
        tablet: { type: Number, default: 0 },
        unknown: { type: Number, default: 0 },
      },
      // top pages/urls
      topPages: [{ url: String, count: Number }],
      // geographic breakdown
      topCountries: [{ country: String, count: Number }],
    },
    computedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: false }
);

aggregationSchema.index({ period: 1, periodStart: -1, eventType: 1 }, { unique: true });

const Aggregation = mongoose.model('Aggregation', aggregationSchema);

module.exports = Aggregation;
