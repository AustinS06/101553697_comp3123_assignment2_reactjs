const logger = require('../utils/logger');

const notFound = (req, res) => {
  logger.warn(`Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    status: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
};

const errorHandler = (err, req, res, next) => {
  logger.error(`Error: ${err.message}`);
  if (process.env.NODE_ENV !== 'production' && err.stack) {
    logger.error(err.stack);
  }

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return res.status(400).json({ status: false, message: 'Validation error', errors });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({ status: false, message: `${field} already exists` });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ status: false, message: `Invalid ${err.path}: ${err.value}` });
  }

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ status: false, message: 'File too large. Maximum size is 2 MB.' });
  }

  if (err.message && err.message.includes('Only image files')) {
    return res.status(400).json({ status: false, message: err.message });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    status: false,
    message:
      process.env.NODE_ENV === 'production' && statusCode === 500
        ? 'Internal server error'
        : err.message || 'Internal server error',
  });
};

module.exports = { notFound, errorHandler };
