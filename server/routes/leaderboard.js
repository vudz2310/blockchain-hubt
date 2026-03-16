import express from 'express';
import Leaderboard from '../models/Leaderboard.js';
import { authenticateToken, optionalAuth } from '../middleware/auth.js';
import { logInfo, logError } from '../config/logger.js';

const router = express.Router();

// Get overall leaderboard (top players by overall score)
router.get('/overall', optionalAuth, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const skip = parseInt(req.query.skip) || 0;

    const leaderboard = await Leaderboard.find()
      .sort({ overallScore: -1 })
      .limit(limit)
      .skip(skip)
      .select('-__v');

    const total = await Leaderboard.countDocuments();

    res.json({
      leaderboard,
      total,
      limit,
      skip
    });
  } catch (error) {
    logError('Get overall leaderboard error', error);
    res.status(500).json({ message: error.message });
  }
});

// Get mining leaderboard (top miners)
router.get('/mining', optionalAuth, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const skip = parseInt(req.query.skip) || 0;

    const leaderboard = await Leaderboard.find()
      .sort({ totalBlocksMined: -1, totalCoinsEarned: -1 })
      .limit(limit)
      .skip(skip)
      .select('userId username totalBlocksMined totalCoinsEarned bestHashRate miningRank');

    const total = await Leaderboard.countDocuments();

    res.json({
      leaderboard,
      total,
      limit,
      skip,
      category: 'mining'
    });
  } catch (error) {
    logError('Get mining leaderboard error', error);
    res.status(500).json({ message: error.message });
  }
});

// Get XP leaderboard (top learners)
router.get('/xp', optionalAuth, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const skip = parseInt(req.query.skip) || 0;

    const leaderboard = await Leaderboard.find()
      .sort({ totalXP: -1, level: -1 })
      .limit(limit)
      .skip(skip)
      .select('userId username totalXP level lessonsCompleted xpRank');

    const total = await Leaderboard.countDocuments();

    res.json({
      leaderboard,
      total,
      limit,
      skip,
      category: 'xp'
    });
  } catch (error) {
    logError('Get XP leaderboard error', error);
    res.status(500).json({ message: error.message });
  }
});

// Get wealth leaderboard (richest users)
router.get('/wealth', optionalAuth, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const skip = parseInt(req.query.skip) || 0;

    const leaderboard = await Leaderboard.find()
      .sort({ currentBalance: -1 })
      .limit(limit)
      .skip(skip)
      .select('userId username currentBalance wealthRank');

    const total = await Leaderboard.countDocuments();

    res.json({
      leaderboard,
      total,
      limit,
      skip,
      category: 'wealth'
    });
  } catch (error) {
    logError('Get wealth leaderboard error', error);
    res.status(500).json({ message: error.message });
  }
});

// Get user's rank in all categories
router.get('/user/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;

    // Check if requesting own data or is admin
    if (req.user.userId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only view your own rankings' });
    }

    const userLeaderboard = await Leaderboard.findOne({ userId });

    if (!userLeaderboard) {
      return res.status(404).json({ message: 'User not found in leaderboard' });
    }

    res.json({ rankings: userLeaderboard });
  } catch (error) {
    logError('Get user rankings error', error);
    res.status(500).json({ message: error.message });
  }
});

// Update leaderboard for a user (protected)
router.post('/update/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;

    // Only allow updating own stats or admin
    if (req.user.userId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only update your own stats' });
    }

    const leaderboardEntry = await Leaderboard.updateUserStats(userId);

    if (!leaderboardEntry) {
      return res.status(404).json({ message: 'User not found' });
    }

    logInfo('Leaderboard updated', { userId });

    res.json({ 
      message: 'Leaderboard updated successfully',
      entry: leaderboardEntry 
    });
  } catch (error) {
    logError('Update leaderboard error', error);
    res.status(500).json({ message: error.message });
  }
});

// Recalculate all rankings (admin only)
router.post('/recalculate', authenticateToken, async (req, res) => {
  try {
    // Admin only
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    await Leaderboard.recalculateRankings();

    logInfo('All rankings recalculated', { adminId: req.user.userId });

    res.json({ message: 'Rankings recalculated successfully' });
  } catch (error) {
    logError('Recalculate rankings error', error);
    res.status(500).json({ message: error.message });
  }
});

export default router;

