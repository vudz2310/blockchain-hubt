import express from 'express';
import User from '../models/User.js';
import { body, validationResult } from 'express-validator';
import CryptoJS from 'crypto-js';
import { 
  generateAccessToken, 
  generateRefreshToken, 
  verifyRefreshToken,
  authenticateToken 
} from '../middleware/auth.js';
import { authLimiter, registerLimiter, refreshTokenLimiter } from '../middleware/rateLimiter.js';
import { logAuth, logError } from '../config/logger.js';

const router = express.Router();

// Helper: Generate wallet for new user
const generateWallet = () => {
  const privateKey = CryptoJS.lib.WordArray.random(32).toString();
  const publicKey = CryptoJS.SHA256(privateKey).toString();
  const hash = CryptoJS.SHA256(publicKey).toString();
  const address = '0x' + hash.substring(0, 40);
  
  return {
    address,
    publicKey,
    privateKey, // In production, encrypt this!
    balance: 100 // Starting balance
  };
};

// Validation rules
const registerValidation = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  body('email')
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Must be a valid email address'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number')
];

const loginValidation = [
  body('email')
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Must be a valid email address'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

// Register
router.post('/register', registerLimiter, registerValidation, async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { username, email, password } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      logAuth('register_failed', null, false, { 
        reason: 'user_exists',
        email,
        username 
      });
      return res.status(400).json({ 
        message: existingUser.email === email 
          ? 'Email already registered' 
          : 'Username already taken' 
      });
    }

    // Create user
    const user = new User({
      username,
      email,
      password,
      role: 'user',
      wallet: generateWallet() // Auto-generate wallet!
    });

    await user.save();

    // Generate tokens
    const accessToken = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id, user.role);

    // Save refresh token to database
    user.refreshToken = refreshToken;
    user.lastLogin = new Date();
    await user.save();

    logAuth('register', user._id, true, { username, email });

    res.status(201).json({
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        wallet: user.wallet,
        progress: user.progress,
        miningStats: user.miningStats
      }
    });
  } catch (error) {
    logError('Registration error', error);
    res.status(500).json({ message: error.message });
  }
});

// Login
router.post('/login', authLimiter, loginValidation, async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      logAuth('login_failed', null, false, { 
        reason: 'user_not_found',
        email 
      });
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Check if user is active
    if (!user.isActive) {
      logAuth('login_failed', user._id, false, { 
        reason: 'account_disabled',
        email 
      });
      return res.status(403).json({ message: 'Account has been disabled' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      logAuth('login_failed', user._id, false, { 
        reason: 'wrong_password',
        email 
      });
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Generate tokens
    const accessToken = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id, user.role);

    // Save refresh token and update last login
    user.refreshToken = refreshToken;
    user.lastLogin = new Date();
    await user.save();

    logAuth('login', user._id, true, { email });

    res.json({
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        wallet: user.wallet,
        progress: user.progress,
        miningStats: user.miningStats,
        achievements: user.achievements
      }
    });
  } catch (error) {
    logError('Login error', error);
    res.status(500).json({ message: error.message });
  }
});

// Refresh token
router.post('/refresh', refreshTokenLimiter, async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({ message: 'Refresh token required' });
    }

    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);
    if (!decoded) {
      return res.status(403).json({ message: 'Invalid refresh token' });
    }

    // Find user and check if refresh token matches
    const user = await User.findById(decoded.userId);
    if (!user || user.refreshToken !== refreshToken) {
      logAuth('refresh_failed', decoded.userId, false, { 
        reason: 'token_mismatch' 
      });
      return res.status(403).json({ message: 'Invalid refresh token' });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(403).json({ message: 'Account has been disabled' });
    }

    // Generate new tokens
    const newAccessToken = generateAccessToken(user._id, user.role);
    const newRefreshToken = generateRefreshToken(user._id, user.role);

    // Update refresh token in database
    user.refreshToken = newRefreshToken;
    await user.save();

    logAuth('refresh_token', user._id, true);

    res.json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    });
  } catch (error) {
    logError('Refresh token error', error);
    res.status(500).json({ message: error.message });
  }
});

// Logout
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (user) {
      user.refreshToken = null;
      await user.save();
      logAuth('logout', user._id, true);
    }

    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    logError('Logout error', error);
    res.status(500).json({ message: error.message });
  }
});

// Get current user profile
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password -refreshToken');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    logError('Get profile error', error);
    res.status(500).json({ message: error.message });
  }
});

export default router;

