import express from 'express';
import Mempool from '../models/Mempool.js';
import { authenticateToken, optionalAuth } from '../middleware/auth.js';
import { transactionLimiter } from '../middleware/rateLimiter.js';
import { logTransaction, logError } from '../config/logger.js';

const router = express.Router();

// Get all pending transactions in mempool
router.get('/', optionalAuth, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const skip = parseInt(req.query.skip) || 0;
    const status = req.query.status || 'pending';

    const query = status === 'all' ? {} : { status };

    const transactions = await Mempool.find(query)
      .sort({ priority: -1, createdAt: 1 })
      .limit(limit)
      .skip(skip)
      .populate('pickedBy', 'username');

    const total = await Mempool.countDocuments(query);

    res.json({
      transactions,
      total,
      limit,
      skip
    });
  } catch (error) {
    logError('Get mempool error', error);
    res.status(500).json({ message: error.message });
  }
});

// Get transaction by ID from mempool
router.get('/:txId', optionalAuth, async (req, res) => {
  try {
    const transaction = await Mempool.findOne({ txId: req.params.txId })
      .populate('pickedBy', 'username');

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found in mempool' });
    }

    res.json({ transaction });
  } catch (error) {
    logError('Get mempool transaction error', error);
    res.status(500).json({ message: error.message });
  }
});

// Get transactions by address from mempool
router.get('/address/:address', optionalAuth, async (req, res) => {
  try {
    const { address } = req.params;
    const type = req.query.type; // 'sent', 'received', or undefined (all)

    let query = {};
    if (type === 'sent') {
      query.from = address;
    } else if (type === 'received') {
      query.to = address;
    } else {
      query = { $or: [{ from: address }, { to: address }] };
    }

    const transactions = await Mempool.find(query)
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ 
      transactions,
      address,
      type: type || 'all'
    });
  } catch (error) {
    logError('Get mempool transactions by address error', error);
    res.status(500).json({ message: error.message });
  }
});

// Add transaction to mempool
router.post('/', authenticateToken, transactionLimiter, async (req, res) => {
  try {
    const { txId, from, to, amount, fee, signature, data } = req.body;

    // Validate required fields
    if (!txId || !from || !to || !amount || !signature) {
      return res.status(400).json({ 
        message: 'Missing required fields: txId, from, to, amount, signature' 
      });
    }

    // Check if transaction already exists
    const existingTx = await Mempool.findOne({ txId });
    if (existingTx) {
      return res.status(400).json({ message: 'Transaction already in mempool' });
    }

    // Validate amount
    if (amount <= 0) {
      return res.status(400).json({ message: 'Amount must be greater than 0' });
    }

    // Check max amount
    const maxAmount = parseInt(process.env.MAX_TRANSACTION_AMOUNT) || 10000;
    if (amount > maxAmount) {
      return res.status(400).json({ 
        message: `Amount exceeds maximum allowed (${maxAmount})` 
      });
    }

    // Check mempool size limit
    const mempoolSize = await Mempool.countDocuments({ status: 'pending' });
    const maxSize = parseInt(process.env.MEMPOOL_MAX_SIZE) || 100;
    
    if (mempoolSize >= maxSize) {
      return res.status(429).json({ 
        message: 'Mempool is full. Please try again later.' 
      });
    }

    // Create mempool transaction
    const mempoolTx = new Mempool({
      txId,
      from,
      to,
      amount,
      fee: fee || parseFloat(process.env.DEFAULT_TRANSACTION_FEE) || 0.001,
      signature,
      data: data || '',
      status: 'pending'
    });

    await mempoolTx.save();

    logTransaction('added_to_mempool', txId, { from, to, amount });

    res.status(201).json({
      message: 'Transaction added to mempool',
      transaction: mempoolTx
    });
  } catch (error) {
    logError('Add to mempool error', error);
    res.status(500).json({ message: error.message });
  }
});

// Pick transactions for mining
router.post('/pick', authenticateToken, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;

    const transactions = await Mempool.pickTransactionsForMining(limit);

    // Mark transactions as picked
    const pickedTxIds = [];
    for (const tx of transactions) {
      await tx.markAsPicked(req.user.userId);
      pickedTxIds.push(tx.txId);
    }

    logTransaction('picked_for_mining', `batch_${transactions.length}`, {
      minerId: req.user.userId,
      count: transactions.length,
      txIds: pickedTxIds
    });

    res.json({
      transactions,
      count: transactions.length
    });
  } catch (error) {
    logError('Pick transactions error', error);
    res.status(500).json({ message: error.message });
  }
});

// Confirm transactions (called after block is mined)
router.post('/confirm', authenticateToken, async (req, res) => {
  try {
    const { txIds, blockHash, blockIndex } = req.body;

    if (!txIds || !Array.isArray(txIds) || txIds.length === 0) {
      return res.status(400).json({ message: 'txIds array is required' });
    }

    if (!blockHash || blockIndex === undefined) {
      return res.status(400).json({ message: 'blockHash and blockIndex are required' });
    }

    const confirmedTxs = [];

    for (const txId of txIds) {
      const tx = await Mempool.findOne({ txId });
      if (tx) {
        await tx.confirm(blockHash, blockIndex);
        confirmedTxs.push(txId);
      }
    }

    logTransaction('confirmed_batch', `block_${blockIndex}`, {
      minerId: req.user.userId,
      blockHash,
      blockIndex,
      count: confirmedTxs.length,
      txIds: confirmedTxs
    });

    res.json({
      message: 'Transactions confirmed',
      confirmed: confirmedTxs.length,
      txIds: confirmedTxs
    });
  } catch (error) {
    logError('Confirm transactions error', error);
    res.status(500).json({ message: error.message });
  }
});

// Reset stale transactions (admin or automated)
router.post('/reset-stale', authenticateToken, async (req, res) => {
  try {
    // Only admin can manually trigger this
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    await Mempool.resetStaleTransactions();

    res.json({ message: 'Stale transactions reset successfully' });
  } catch (error) {
    logError('Reset stale transactions error', error);
    res.status(500).json({ message: error.message });
  }
});

// Clean expired transactions (admin only)
router.delete('/clean-expired', authenticateToken, async (req, res) => {
  try {
    // Only admin can manually trigger this
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    await Mempool.cleanExpired();

    res.json({ message: 'Expired transactions cleaned successfully' });
  } catch (error) {
    logError('Clean expired transactions error', error);
    res.status(500).json({ message: error.message });
  }
});

// Get mempool statistics
router.get('/stats/overview', optionalAuth, async (req, res) => {
  try {
    const [pending, picked, confirmed, failed] = await Promise.all([
      Mempool.countDocuments({ status: 'pending' }),
      Mempool.countDocuments({ status: 'picked' }),
      Mempool.countDocuments({ status: 'confirmed' }),
      Mempool.countDocuments({ status: 'failed' })
    ]);

    const avgFee = await Mempool.aggregate([
      { $match: { status: 'pending' } },
      { $group: { _id: null, avgFee: { $avg: '$fee' } } }
    ]);

    res.json({
      pending,
      picked,
      confirmed,
      failed,
      total: pending + picked + confirmed + failed,
      averageFee: avgFee[0]?.avgFee || 0
    });
  } catch (error) {
    logError('Get mempool stats error', error);
    res.status(500).json({ message: error.message });
  }
});

export default router;

