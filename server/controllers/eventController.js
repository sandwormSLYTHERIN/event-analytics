const eventService = require('../services/eventService');
const Event = require('../models/Event');

const eventController = {
  async ingestEvent(req, res, next) {
    try {
      const event = await eventService.ingestOne(req.body);
      res.status(202).json({
        success: true,
        message: 'Event accepted',
        eventId: event.eventId,
      });
    } catch (err) {
      next(err);
    }
  },

  async ingestBatch(req, res, next) {
    try {
      const { events } = req.body;
      const result = await eventService.ingestBatch(events);
      res.status(202).json({
        success: true,
        message: 'Batch accepted',
        ...result,
      });
    } catch (err) {
      next(err);
    }
  },

  async getEvents(req, res, next) {
    try {
      const { type, userId, sessionId, startDate, endDate, limit = 100, skip = 0 } = req.query;
      const result = await eventService.queryEvents({
        type, userId, sessionId, startDate, endDate,
        limit: Math.min(parseInt(limit), 1000),
        skip: parseInt(skip),
      });
      res.json({ success: true, ...result });
    } catch (err) {
      next(err);
    }
  },

  async getEventById(req, res, next) {
    try {
      const event = await Event.findOne({ eventId: req.params.eventId }).lean();
      if (!event) {
        return res.status(404).json({ success: false, message: 'Event not found' });
      }
      res.json({ success: true, event });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = eventController;
