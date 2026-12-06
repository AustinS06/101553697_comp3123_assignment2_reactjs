const express = require('express');
const rateLimit = require('express-rate-limit');
const { signup, login } = require('../controllers/userController');
const { signupValidation, loginValidation } = require('../validators/userValidators');
const validate = require('../middleware/validate');
const logger = require('../utils/logger');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    status: false,
    message: 'Too many authentication attempts from this IP. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next, options) => {
    logger.warn(`Rate limit exceeded on auth: ${req.method} ${req.originalUrl} from ${req.ip}`);
    res.status(429).json(options.message);
  },
});

router.post('/signup', authLimiter, signupValidation, validate, signup);
router.post('/login', authLimiter, loginValidation, validate, login);

module.exports = router;
