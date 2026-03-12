const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    eventId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    type: {
      type: String,
      required: true,
      enum: [
        'page_view',
        'click',
        'scroll',
        'form_submit',
        'purchase',
        'signup',
        'login',
        'logout',
        'search',
        'error',
        'custom',
      ],
      index: true,
    },
    userId: {
      type: String,
      index: true,
      default: null,
    },
    sessionId: {
      type: String,
      required: true,
      index: true,
    },
    properties: {
      // Flexible field for event-specific data
      url: String,
      referrer: String,
      element: String,
      value: mongoose.Schema.Types.Mixed,
      category: String,
      label: String,
      metadata: mongoose.Schema.Types.Mixed,
    },
    device: {
      type: { type: String, enum: ['desktop', 'mobile', 'tablet', 'unknown'], default: 'unknown' },
      os: String,
      browser: String,
      userAgent: String,
    },
    geo: {
      country: String,
      region: String,
      city: String,
      ip: String,
    },
    timestamp: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },
    receivedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    // Use a capped collection option via TTL for auto-cleanup after 90 days
    timestamps: false,
  }
);

// Compound indexes for common query patterns
eventSchema.index({ type: 1, timestamp: -1 });
eventSchema.index({ userId: 1, timestamp: -1 });
eventSchema.index({ sessionId: 1, timestamp: 1 });
eventSchema.index({ 'properties.url': 1, timestamp: -1 });
eventSchema.index({ timestamp: -1 }); // for range queries

// TTL index: auto-delete events older than 90 days
eventSchema.index({ receivedAt: 1 }, { expireAfterSeconds: 7776000 });

const Event = mongoose.model('Event', eventSchema);

module.exports = Event;
