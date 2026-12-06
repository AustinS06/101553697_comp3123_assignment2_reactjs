const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../utils/logger');

const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  });

const signup = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    const existing = await User.findOne({ $or: [{ username }, { email }] });
    if (existing) {
      if (existing.username === username) {
        return res.status(409).json({ status: false, message: 'Username already exists' });
      }
      return res.status(409).json({ status: false, message: 'Email already exists' });
    }
    const user = await User.create({ username, email, password });
    logger.info(`User registered: ${user.username} (${user._id})`);
    res.status(201).json({
      status: true,
      message: 'User created successfully',
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        created_at: user.created_at,
        updated_at: user.updated_at,
      },
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    const query = username ? { username } : { email: email.toLowerCase() };
    const user = await User.findOne(query).select('+password');
    if (!user) {
      return res.status(401).json({ status: false, message: 'Invalid username/email or password' });
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ status: false, message: 'Invalid username/email or password' });
    }
    const token = generateToken(user._id);
    logger.info(`User logged in: ${user.username} (${user._id})`);
    res.status(200).json({
      status: true,
      message: 'Login successful',
      token,
      user: { _id: user._id, username: user.username, email: user.email },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { signup, login };
