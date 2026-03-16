import express from 'express';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import Mempool from '../models/Mempool.js';
import CryptoJS from 'crypto-js';
import { authenticateToken } from '../middleware/auth.js';
import { transactionLimiter } from '../middleware/rateLimiter.js';
import { logTransaction, logError } from '../config/logger.js';
import { emitNewTransaction } from '../config/socket.js';

const router = express.Router();

// Get user wallet
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('wallet username');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      wallet: {
        address: user.wallet.address,
        publicKey: user.wallet.publicKey,
        balance: user.wallet.balance
      },
      username: user.username
    });
  } catch (error) {
    logError('Get wallet error', error);
    res.status(500).json({ message: error.message });
  }
});

// Transfer coins between users
router.post('/transfer', authenticateToken, transactionLimiter, async (req, res) => {
  try {
    const { toAddress, amount, privateKey } = req.body;

    // Validation
    if (!toAddress || !amount || !privateKey) {
      return res.status(400).json({ 
        message: 'Missing required fields: toAddress, amount, privateKey' 
      });
    }

    if (amount <= 0) {
      return res.status(400).json({ message: 'Amount must be greater than 0' });
    }

    // Get sender
    const sender = await User.findById(req.user.userId);
    if (!sender) {
      return res.status(404).json({ message: 'Sender not found' });
    }

    // Verify private key belongs to sender
    const expectedPublicKey = CryptoJS.SHA256(privateKey).toString();
    if (sender.wallet.publicKey !== expectedPublicKey) {
      return res.status(403).json({ message: 'Invalid private key' });
    }

    // Check balance
    const fee = parseFloat(process.env.DEFAULT_TRANSACTION_FEE) || 0.001;
    const totalAmount = parseFloat(amount) + fee;
    
    if (sender.wallet.balance < totalAmount) {
      return res.status(400).json({ 
        message: `Insufficient balance. Need ${totalAmount} (${amount} + ${fee} fee)` 
      });
    }

    // Find recipient
    const recipient = await User.findOne({ 'wallet.address': toAddress });
    if (!recipient) {
      return res.status(404).json({ message: 'Recipient address not found' });
    }

    // Can't send to yourself
    if (sender.wallet.address === recipient.wallet.address) {
      return res.status(400).json({ message: 'Cannot send to yourself' });
    }

    // Create transaction
    const txData = {
      from: sender.wallet.address,
      to: recipient.wallet.address,
      amount: parseFloat(amount),
      timestamp: Date.now()
    };

    const txId = CryptoJS.lib.WordArray.random(16).toString();
    const signature = CryptoJS.HmacSHA256(JSON.stringify(txData), privateKey).toString();

    // Update balances
    sender.wallet.balance -= totalAmount;
    recipient.wallet.balance += parseFloat(amount);

    await sender.save();
    await recipient.save();

    // Create transaction record
    const transaction = new Transaction({
      txId,
      from: sender.wallet.address,
      to: recipient.wallet.address,
      amount: parseFloat(amount),
      fee,
      signature,
      status: 'confirmed',
      timestamp: new Date()
    });

    await transaction.save();

    // Also add to mempool (for mining simulation)
    const mempoolTx = new Mempool({
      txId,
      from: sender.wallet.address,
      to: recipient.wallet.address,
      amount: parseFloat(amount),
      fee,
      signature,
      status: 'confirmed'
    });

    await mempoolTx.save();

    logTransaction('transfer_completed', txId, {
      from: sender.wallet.address,
      to: recipient.wallet.address,
      amount: parseFloat(amount)
    });

    // Emit real-time notification
    emitNewTransaction({
      txId,
      from: sender.wallet.address,
      to: recipient.wallet.address,
      amount: parseFloat(amount),
      fromUserId: sender._id,
      toUserId: recipient._id,
      timestamp: new Date()
    });

    res.json({
      message: 'Transfer successful',
      transaction: {
        txId,
        from: sender.wallet.address,
        to: recipient.wallet.address,
        amount: parseFloat(amount),
        fee,
        newBalance: sender.wallet.balance
      }
    });

  } catch (error) {
    logError('Transfer error', error);
    res.status(500).json({ message: error.message });
  }
});

// Get transaction history for user
router.get('/transactions', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const transactions = await Transaction.find({
      $or: [
        { from: user.wallet.address },
        { to: user.wallet.address }
      ]
    })
    .sort({ timestamp: -1 })
    .limit(50);

    const formatted = transactions.map(tx => ({
      id: tx.txId,
      type: tx.from === user.wallet.address ? 'sent' : 'received',
      from: tx.from,
      to: tx.to,
      amount: tx.amount,
      fee: tx.fee,
      status: tx.status,
      timestamp: tx.timestamp
    }));

    res.json({ transactions: formatted });
  } catch (error) {
    logError('Get transactions error', error);
    res.status(500).json({ message: error.message });
  }
});

// Get balance
router.get('/balance', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('wallet.balance');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ balance: user.wallet.balance });
  } catch (error) {
    logError('Get balance error', error);
    res.status(500).json({ message: error.message });
  }
});

// Find user by wallet address (for searching)
router.get('/address/:address', async (req, res) => {
  try {
    const user = await User.findOne({ 'wallet.address': req.params.address })
      .select('username wallet.address');
    
    if (!user) {
      return res.status(404).json({ message: 'Address not found' });
    }

    res.json({
      username: user.username,
      address: user.wallet.address
    });
  } catch (error) {
    logError('Find address error', error);
    res.status(500).json({ message: error.message });
  }
});

export default router;

