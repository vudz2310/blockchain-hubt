import express from 'express';
import Block from '../models/Block.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all blocks
router.get('/', async (req, res) => {
  try {
    const { limit = 50, skip = 0 } = req.query;
    const blocks = await Block.find()
      .sort({ index: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .populate('minedBy', 'username');

    res.json(blocks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get block by index
router.get('/:index', async (req, res) => {
  try {
    const block = await Block.findOne({ index: parseInt(req.params.index) })
      .populate('minedBy', 'username');
    
    if (!block) {
      return res.status(404).json({ message: 'Block not found' });
    }

    res.json(block);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new block
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { index, timestamp, data, previousHash, hash, nonce, difficulty } = req.body;

    const block = new Block({
      index,
      timestamp: timestamp || new Date(),
      data,
      previousHash,
      hash,
      nonce,
      difficulty: difficulty || 2,
      minedBy: req.user.userId,
      isValid: true
    });

    await block.save();

    res.status(201).json(block);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user's mined blocks
router.get('/user/:userId', async (req, res) => {
  try {
    const blocks = await Block.find({ minedBy: req.params.userId })
      .sort({ index: -1 })
      .limit(50);

    res.json(blocks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

