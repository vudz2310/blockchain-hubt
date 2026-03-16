import rateLimit from 'express-rate-limit';
import { logWarning } from '../config/logger.js';

// General API rate limiter
export const apiLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: {
    message: 'Too many requests from this IP, please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logWarning('Rate limit exceeded', {
      ip: req.ip,
      url: req.url,
      method: req.method
    });
    res.status(429).json({
      message: 'Too many requests, please try again later.',
      retryAfter: '15 minutes'
    });
  }
});

// Strict rate limiter for authentication endpoints
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.LOGIN_RATE_LIMIT_MAX) || 5,
  skipSuccessfulRequests: false,
  message: {
    message: 'Too many login attempts, please try again after 15 minutes.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logWarning('Auth rate limit exceeded', {
      ip: req.ip,
      url: req.url,
      email: req.body?.email
    });
    res.status(429).json({
      message: 'Too many authentication attempts. Please try again after 15 minutes.',
      retryAfter: '15 minutes'
    });
  }
});

// Register rate limiter
export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: parseInt(process.env.REGISTER_RATE_LIMIT_MAX) || 3,
  message: {
    message: 'Too many accounts created from this IP, please try again after an hour.',
    retryAfter: '1 hour'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logWarning('Register rate limit exceeded', {
      ip: req.ip,
      email: req.body?.email,
      username: req.body?.username
    });
    res.status(429).json({
      message: 'Too many registration attempts. Please try again after an hour.',
      retryAfter: '1 hour'
    });
  }
});

// Refresh token rate limiter
export const refreshTokenLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.REFRESH_TOKEN_RATE_LIMIT_MAX) || 10,
  message: {
    message: 'Too many refresh token requests, please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Mining rate limiter (prevent spam mining)
export const miningLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: parseInt(process.env.MINING_RATE_LIMIT_MAX) || 20,
  message: {
    message: 'Too many mining requests, please slow down.',
    retryAfter: '1 minute'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Transaction creation rate limiter
export const transactionLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: {
    message: 'Too many transactions, please wait a moment.',
    retryAfter: '1 minute'
  },
  standardHeaders: true,
  legacyHeaders: false
});

export default {
  apiLimiter,
  authLimiter,
  registerLimiter,
  refreshTokenLimiter,
  miningLimiter,
  transactionLimiter
};

