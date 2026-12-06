const { validationResult } = require('express-validator');
const logger = require('../utils/logger');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const extracted = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
    }));
    logger.warn(`Validation failed - ${req.method} ${req.originalUrl}: ${JSON.stringify(extracted)}`);
    return res.status(400).json({
      status: false,
      message: 'Validation failed',
      errors: extracted,
    });
  }
  next();
};

module.exports = validate;
