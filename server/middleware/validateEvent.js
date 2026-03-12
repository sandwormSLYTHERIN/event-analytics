const Joi = require('joi');

const singleEventSchema = Joi.object({
  eventId: Joi.string().optional(),
  type: Joi.string()
    .valid('page_view', 'click', 'scroll', 'form_submit', 'purchase', 'signup', 'login', 'logout', 'search', 'error', 'custom')
    .required(),
  userId: Joi.string().allow(null, '').optional(),
  sessionId: Joi.string().required(),
  properties: Joi.object().optional(),
  device: Joi.object({
    type: Joi.string().valid('desktop', 'mobile', 'tablet', 'unknown').optional(),
    os: Joi.string().optional(),
    browser: Joi.string().optional(),
    userAgent: Joi.string().optional(),
  }).optional(),
  geo: Joi.object({
    country: Joi.string().optional(),
    region: Joi.string().optional(),
    city: Joi.string().optional(),
    ip: Joi.string().optional(),
  }).optional(),
  timestamp: Joi.date().iso().optional(),
});

const batchEventSchema = Joi.object({
  events: Joi.array().items(singleEventSchema).min(1).max(10000).required(),
});

const validateEvent = (req, res, next) => {
  const { error } = singleEventSchema.validate(req.body, { abortEarly: false });
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: error.details.map(d => d.message),
    });
  }
  next();
};

const validateBatchEvents = (req, res, next) => {
  const { error } = batchEventSchema.validate(req.body, { abortEarly: false });
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Batch validation failed',
      errors: error.details.map(d => d.message),
    });
  }
  next();
};

module.exports = { validateEvent, validateBatchEvents };
