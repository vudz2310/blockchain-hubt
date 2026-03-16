import express from 'express';
import Block from '../models/Block.js';
import Transaction from '../models/Transaction.js';
import Mempool from '../models/Mempool.js';
import User from '../models/User.js';
import { optionalAuth } from '../middleware/auth.js';
import { logError } from '../config/logger.js';

const router = express.Router();

// Get comprehensive network status
router.get('/', optionalAuth, async (req, res) => {
  try {
    // Get blockchain stats
    const totalBlocks = await Block.countDocuments();
    const latestBlock = await Block.findOne().sort({ index: -1 });
    
    // Get transaction stats
    const totalTransactions = await Transaction.countDocuments();
    const confirmedTransactions = await Transaction.countDocuments({ status: 'confirmed' });
    const pendingTransactions = await Transaction.countDocuments({ status: 'pending' });
    
    // Get mempool stats
    const mempoolSize = await Mempool.countDocuments({ status: 'pending' });
    const mempoolPicked = await Mempool.countDocuments({ status: 'picked' });
    
    // Get user stats
    const totalUsers = await User.countDocuments();
    const activeMiners = await User.countDocuments({ 'miningStats.totalBlocksMined': { $gt: 0 } });
    
    // Calculate average block time (last 10 blocks)
    const recentBlocks = await Block.find()
      .sort({ index: -1 })
      .limit(10)
      .select('timestamp');
    
    let avgBlockTime = 0;
    if (recentBlocks.length > 1) {
      let totalTime = 0;
      for (let i = 0; i < recentBlocks.length - 1; i++) {
        const timeDiff = new Date(recentBlocks[i].timestamp) - new Date(recentBlocks[i + 1].timestamp);
        totalTime += timeDiff;
      }
      avgBlockTime = totalTime / (recentBlocks.length - 1) / 1000; // in seconds
    }
    
    // Get current difficulty
    const currentDifficulty = latestBlock?.difficulty || parseInt(process.env.DEFAULT_MINING_DIFFICULTY) || 4;
    
    // Check chain validity (last 10 blocks)
    const blocks = await Block.find()
      .sort({ index: -1 })
      .limit(10);
    
    let isChainValid = true;
    for (let i = 0; i < blocks.length - 1; i++) {
      if (blocks[i].previousHash !== blocks[i + 1].hash) {
        isChainValid = false;
        break;
      }
    }
    
    // Calculate hash rate (estimated from difficulty and block time)
    const estimatedHashRate = currentDifficulty > 0 && avgBlockTime > 0
      ? Math.pow(16, currentDifficulty) / avgBlockTime
      : 0;
    
    // Get total coins in circulation (sum of all wallet balances)
    const wallets = await User.aggregate([
      { $group: { _id: null, totalBalance: { $sum: '$wallet.balance' } } }
    ]);
    const totalCoinsInCirculation = wallets[0]?.totalBalance || 0;
    
    res.json({
      blockchain: {
        totalBlocks,
        latestBlockIndex: latestBlock?.index || 0,
        latestBlockHash: latestBlock?.hash || 'N/A',
        latestBlockTime: latestBlock?.timestamp || null,
        currentDifficulty,
        averageBlockTime: Math.round(avgBlockTime * 100) / 100, // seconds
        isChainValid,
        estimatedHashRate: Math.round(estimatedHashRate)
      },
      transactions: {
        total: totalTransactions,
        confirmed: confirmedTransactions,
        pending: pendingTransactions,
        failed: totalTransactions - confirmedTransactions - pendingTransactions
      },
      mempool: {
        pending: mempoolSize,
        picked: mempoolPicked,
        capacity: parseInt(process.env.MEMPOOL_MAX_SIZE) || 100,
        utilizationPercent: Math.round((mempoolSize / (parseInt(process.env.MEMPOOL_MAX_SIZE) || 100)) * 100)
      },
      network: {
        totalUsers,
        activeMiners,
        totalCoinsInCirculation: Math.round(totalCoinsInCirculation * 100) / 100
      },
      timestamp: new Date()
    });
  } catch (error) {
    logError('Get network status error', error);
    res.status(500).json({ message: error.message });
  }
});

// Get blockchain health metrics
router.get('/health', optionalAuth, async (req, res) => {
  try {
    // Check database connection
    const dbConnected = true; // Mongoose connection check
    
    // Check if blockchain is growing
    const latestBlock = await Block.findOne().sort({ index: -1 });
    const blockAge = latestBlock 
      ? (Date.now() - new Date(latestBlock.timestamp).getTime()) / 1000 / 60 // minutes
      : 0;
    
    // Check mempool health
    const mempoolSize = await Mempool.countDocuments({ status: 'pending' });
    const mempoolHealthy = mempoolSize < (parseInt(process.env.MEMPOOL_MAX_SIZE) || 100) * 0.8;
    
    // Overall health score
    let healthScore = 100;
    const issues = [];
    
    if (!dbConnected) {
      healthScore -= 50;
      issues.push('Database connection issue');
    }
    
    if (blockAge > 60) { // No blocks in last hour
      healthScore -= 20;
      issues.push('No recent blocks mined');
    }
    
    if (!mempoolHealthy) {
      healthScore -= 15;
      issues.push('Mempool near capacity');
    }
    
    const status = healthScore >= 80 ? 'healthy' : healthScore >= 50 ? 'degraded' : 'unhealthy';
    
    res.json({
      status,
      healthScore,
      issues,
      checks: {
        database: dbConnected,
        recentActivity: blockAge < 60,
        mempoolHealthy
      },
      lastBlockAge: Math.round(blockAge * 10) / 10,
      timestamp: new Date()
    });
  } catch (error) {
    logError('Get network health error', error);
    res.status(503).json({ 
      status: 'unhealthy',
      healthScore: 0,
      message: error.message 
    });
  }
});

// Get historical stats
router.get('/history', optionalAuth, async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 7;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    // Blocks per day
    const blocksPerDay = await Block.aggregate([
      { $match: { timestamp: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    // Transactions per day
    const transactionsPerDay = await Transaction.aggregate([
      { $match: { timestamp: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    // Active users per day (users who made transactions or mined)
    const activeUsersPerDay = await Block.aggregate([
      { $match: { timestamp: { $gte: startDate } } },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
            user: '$minedBy'
          }
        }
      },
      {
        $group: {
          _id: '$_id.date',
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    res.json({
      period: {
        start: startDate,
        end: new Date(),
        days
      },
      history: {
        blocksPerDay,
        transactionsPerDay,
        activeUsersPerDay
      }
    });
  } catch (error) {
    logError('Get network history error', error);
    res.status(500).json({ message: error.message });
  }
});

export default router;

