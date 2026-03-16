import express from 'express';
import Lesson from '../models/Lesson.js';
import Progress from '../models/Progress.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all lessons
router.get('/', async (req, res) => {
  try {
    const lessons = await Lesson.find().sort({ order: 1 });
    res.json(lessons);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get lesson by ID
router.get('/:id', async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }
    res.json(lesson);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user progress for lessons
router.get('/progress/:userId', authenticateToken, async (req, res) => {
  try {
    const progress = await Progress.find({ userId: req.params.userId })
      .populate('lessonId');

    res.json(progress);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Save lesson progress
router.post('/:id/progress', authenticateToken, async (req, res) => {
  try {
    const { score, quizAnswers, timeSpent } = req.body;
    const userId = req.user.userId;
    const lessonId = req.params.id;

    let progress = await Progress.findOne({ userId, lessonId });

    if (progress) {
      // Update existing progress
      progress.score = score;
      progress.quizAnswers = quizAnswers;
      progress.timeSpent = timeSpent;
      progress.completed = true;
      progress.completedAt = new Date();
    } else {
      // Create new progress
      progress = new Progress({
        userId,
        lessonId,
        score,
        quizAnswers,
        timeSpent,
        completed: true,
        completedAt: new Date()
      });
    }

    await progress.save();

    res.json(progress);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create lesson (admin only - can add auth middleware later)
router.post('/', async (req, res) => {
  try {
    const lesson = new Lesson(req.body);
    await lesson.save();
    res.status(201).json(lesson);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

