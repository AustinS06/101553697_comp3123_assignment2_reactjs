const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../utils/logger');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      logger.warn(`Auth failed: missing token - ${req.method} ${req.originalUrl}`);
      return res.status(401).json({
        status: false,
        message: 'Access denied. No token provided. Include Authorization: Bearer <token>',
      });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({ status: false, message: 'Access denied. No token provided.' });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({ status: false, message: 'Token has expired. Please login again.' });
      }
      return res.status(401).json({ status: false, message: 'Invalid token. Please login again.' });
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ status: false, message: 'User associated with this token no longer exists.' });
    }

    req.user = user;
    next();
  } catch (error) {
    logger.error(`Auth middleware error: ${error.message}`);
    return res.status(500).json({ status: false, message: 'Internal server error during authentication.' });
  }
};

module.exports = { authenticate };
