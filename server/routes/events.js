const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const { validateEvent, validateBatchEvents } = require('../middleware/validateEvent');

// POST /api/events — ingest a single event
router.post('/', validateEvent, eventController.ingestEvent);

// POST /api/events/batch — ingest a batch of events (up to 10k)
router.post('/batch', validateBatchEvents, eventController.ingestBatch);

// GET /api/events — query events with filters
router.get('/', eventController.getEvents);

// GET /api/events/:eventId — get a specific event
router.get('/:eventId', eventController.getEventById);

module.exports = router;
