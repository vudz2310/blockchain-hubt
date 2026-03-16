import express from 'express';
import Achievement from '../models/Achievement.js';
import User from '../models/User.js';
import Leaderboard from '../models/Leaderboard.js';
import { authenticateToken, requireAdmin, optionalAuth } from '../middleware/auth.js';
import { logInfo, logError } from '../config/logger.js';

const router = express.Router();

// Get all achievements
router.get('/', optionalAuth, async (req, res) => {
  try {
    const category = req.query.category;
    const query = category ? { category } : {};

    const achievements = await Achievement.find(query).sort({ order: 1, category: 1 });

    res.json({ achievements });
  } catch (error) {
    logError('Get achievements error', error);
    res.status(500).json({ message: error.message });
  }
});

// Get achievement by ID
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const achievement = await Achievement.findOne({ id: req.params.id });

    if (!achievement) {
      return res.status(404).json({ message: 'Achievement not found' });
    }

    res.json({ achievement });
  } catch (error) {
    logError('Get achievement error', error);
    res.status(500).json({ message: error.message });
  }
});

// Get user's unlocked achievements
router.get('/user/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).select('achievements username');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get full achievement details
    const achievementIds = user.achievements.map(a => a.achievementId);
    const achievements = await Achievement.find({ id: { $in: achievementIds } });

    // Merge with unlock dates
    const unlockedAchievements = achievements.map(achievement => {
      const userAchievement = user.achievements.find(
        a => a.achievementId === achievement.id
      );
      return {
        ...achievement.toObject(),
        unlockedAt: userAchievement.unlockedAt
      };
    });

    res.json({ 
      username: user.username,
      achievements: unlockedAchievements,
      total: unlockedAchievements.length
    });
  } catch (error) {
    logError('Get user achievements error', error);
    res.status(500).json({ message: error.message });
  }
});

// Check and unlock achievements for a user
router.post('/check/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;

    // Only allow checking own achievements
    if (req.user.userId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only check your own achievements' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get all achievements
    const allAchievements = await Achievement.find();

    // Get user's unlocked achievement IDs
    const unlockedIds = user.achievements.map(a => a.achievementId);

    // Check which achievements should be unlocked
    const newlyUnlocked = [];

    for (const achievement of allAchievements) {
      // Skip if already unlocked
      if (unlockedIds.includes(achievement.id)) continue;

      let shouldUnlock = false;
      const { metric, value, type } = achievement.requirement;

      // Check different metrics
      switch (metric) {
        case 'blocksMined':
          shouldUnlock = user.miningStats.totalBlocksMined >= value;
          break;
        case 'coinsEarned':
          shouldUnlock = user.miningStats.totalCoinsEarned >= value;
          break;
        case 'lessonsCompleted':
          shouldUnlock = user.progress.completedLessons.length >= value;
          break;
        case 'totalXP':
          shouldUnlock = user.progress.totalXP >= value;
          break;
        case 'level':
          shouldUnlock = user.progress.level >= value;
          break;
        case 'balance':
          shouldUnlock = user.wallet.balance >= value;
          break;
        default:
          shouldUnlock = false;
      }

      if (shouldUnlock) {
        user.achievements.push({
          achievementId: achievement.id,
          unlockedAt: new Date()
        });

        // Award rewards
        if (achievement.reward.xp > 0) {
          user.progress.totalXP += achievement.reward.xp;
        }
        if (achievement.reward.coins > 0) {
          user.wallet.balance += achievement.reward.coins;
        }

        newlyUnlocked.push(achievement);
      }
    }

    if (newlyUnlocked.length > 0) {
      await user.save();

      // Update leaderboard
      await Leaderboard.updateUserStats(userId);

      logInfo('Achievements unlocked', { 
        userId, 
        count: newlyUnlocked.length,
        achievements: newlyUnlocked.map(a => a.id)
      });
    }

    res.json({
      newlyUnlocked,
      totalUnlocked: user.achievements.length,
      message: newlyUnlocked.length > 0 
        ? `Unlocked ${newlyUnlocked.length} new achievement(s)!`
        : 'No new achievements unlocked'
    });
  } catch (error) {
    logError('Check achievements error', error);
    res.status(500).json({ message: error.message });
  }
});

// Create achievement (admin only)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const achievement = new Achievement(req.body);
    await achievement.save();

    logInfo('Achievement created', { 
      adminId: req.user.userId,
      achievementId: achievement.id 
    });

    res.status(201).json({ 
      message: 'Achievement created successfully',
      achievement 
    });
  } catch (error) {
    logError('Create achievement error', error);
    res.status(500).json({ message: error.message });
  }
});

// Update achievement (admin only)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const achievement = await Achievement.findOneAndUpdate(
      { id: req.params.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!achievement) {
      return res.status(404).json({ message: 'Achievement not found' });
    }

    logInfo('Achievement updated', { 
      adminId: req.user.userId,
      achievementId: achievement.id 
    });

    res.json({ 
      message: 'Achievement updated successfully',
      achievement 
    });
  } catch (error) {
    logError('Update achievement error', error);
    res.status(500).json({ message: error.message });
  }
});

// Delete achievement (admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const achievement = await Achievement.findOneAndDelete({ id: req.params.id });

    if (!achievement) {
      return res.status(404).json({ message: 'Achievement not found' });
    }

    logInfo('Achievement deleted', { 
      adminId: req.user.userId,
      achievementId: achievement.id 
    });

    res.json({ message: 'Achievement deleted successfully' });
  } catch (error) {
    logError('Delete achievement error', error);
    res.status(500).json({ message: error.message });
  }
});

export default router;

