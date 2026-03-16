import express from 'express';
import Transaction from '../models/Transaction.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all transactions
router.get('/', async (req, res) => {
  try {
    const { limit = 50, skip = 0, status } = req.query;
    const query = status ? { status } : {};
    
    const transactions = await Transaction.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get transaction by ID
router.get('/:txId', async (req, res) => {
  try {
    const transaction = await Transaction.findOne({ txId: req.params.txId });
    
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    res.json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get transactions by address
router.get('/address/:address', async (req, res) => {
  try {
    const { type } = req.query; // 'sent' or 'received'
    const address = req.params.address;

    let query = {};
    if (type === 'sent') {
      query = { from: address };
    } else if (type === 'received') {
      query = { to: address };
    } else {
      query = {
        $or: [{ from: address }, { to: address }]
      };
    }

    const transactions = await Transaction.find(query)
      .sort({ timestamp: -1 })
      .limit(100);

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new transaction
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { from, to, amount, fee, signature } = req.body;

    const transaction = new Transaction({
      txId: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      from,
      to,
      amount,
      fee: fee || 0,
      signature,
      status: 'pending'
    });

    await transaction.save();

    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update transaction status
router.patch('/:txId/status', authenticateToken, async (req, res) => {
  try {
    const { status, blockHash, blockIndex } = req.body;

    const transaction = await Transaction.findOne({ txId: req.params.txId });
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    transaction.status = status;
    if (blockHash) transaction.blockHash = blockHash;
    if (blockIndex) transaction.blockIndex = blockIndex;

    await transaction.save();

    res.json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

