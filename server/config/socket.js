import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { logInfo, logError, logWarning } from './logger.js';

let io;

// Initialize Socket.IO server
export const initSocketServer = (httpServer) => {
  const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:3000')
    .split(',')
    .map(origin => origin.trim());

  io = new Server(httpServer, {
    cors: {
      origin: function(origin, callback) {
        // Allow requests with no origin (mobile apps, curl, Postman)
        if (!origin) return callback(null, true);
        
        if (allowedOrigins.indexOf(origin) !== -1) {
          callback(null, true);
        } else {
          console.warn(`⚠️  Socket.IO CORS blocked origin: ${origin}`);
          callback(new Error('Not allowed by CORS'));
        }
      },
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  // Authentication middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      // Allow anonymous connections
      socket.userId = null;
      socket.role = 'anonymous';
      return next();
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
      socket.userId = decoded.userId;
      socket.role = decoded.role || 'user';
      next();
    } catch (error) {
      logWarning('Socket authentication failed', { error: error.message });
      socket.userId = null;
      socket.role = 'anonymous';
      next();
    }
  });

  // Connection handler
  io.on('connection', (socket) => {
    const userId = socket.userId || 'anonymous';
    logInfo('Socket connected', { socketId: socket.id, userId });

    // Join user's personal room
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    // Join general room
    socket.join('general');

    // Handle custom events
    socket.on('join:leaderboard', () => {
      socket.join('leaderboard');
      logInfo('User joined leaderboard room', { socketId: socket.id, userId });
    });

    socket.on('leave:leaderboard', () => {
      socket.leave('leaderboard');
      logInfo('User left leaderboard room', { socketId: socket.id, userId });
    });

    socket.on('join:mining', () => {
      socket.join('mining');
      logInfo('User joined mining room', { socketId: socket.id, userId });
    });

    socket.on('leave:mining', () => {
      socket.leave('mining');
      logInfo('User left mining room', { socketId: socket.id, userId });
    });

    socket.on('disconnect', (reason) => {
      logInfo('Socket disconnected', { 
        socketId: socket.id, 
        userId,
        reason 
      });
    });

    // Send welcome message
    socket.emit('welcome', {
      message: 'Connected to CryptoLearn Hub',
      userId: socket.userId,
      role: socket.role
    });
  });

  logInfo('Socket.IO server initialized');

  return io;
};

// Get Socket.IO instance
export const getIO = () => {
  if (!io) {
    throw new Error('Socket.IO not initialized');
  }
  return io;
};

// Emit events

// Emit to all users
export const emitToAll = (event, data) => {
  if (io) {
    io.to('general').emit(event, data);
    logInfo('Event emitted to all', { event, dataKeys: Object.keys(data) });
  }
};

// Emit to specific user
export const emitToUser = (userId, event, data) => {
  if (io) {
    io.to(`user:${userId}`).emit(event, data);
    logInfo('Event emitted to user', { userId, event });
  }
};

// Emit to leaderboard watchers
export const emitToLeaderboard = (event, data) => {
  if (io) {
    io.to('leaderboard').emit(event, data);
    logInfo('Event emitted to leaderboard', { event });
  }
};

// Emit to miners
export const emitToMiners = (event, data) => {
  if (io) {
    io.to('mining').emit(event, data);
    logInfo('Event emitted to miners', { event });
  }
};

// Specific event emitters

// New block mined
export const emitBlockMined = (block, miner) => {
  emitToAll('block:mined', {
    block: {
      index: block.index,
      hash: block.hash,
      timestamp: block.timestamp,
      difficulty: block.difficulty,
      transactionCount: block.data?.transactions?.length || 0
    },
    miner: {
      id: miner._id,
      username: miner.username
    }
  });
};

// New transaction
export const emitNewTransaction = (transaction) => {
  emitToAll('transaction:new', {
    txId: transaction.txId,
    from: transaction.from,
    to: transaction.to,
    amount: transaction.amount,
    timestamp: transaction.timestamp || new Date()
  });

  // Notify sender and receiver
  if (transaction.fromUserId) {
    emitToUser(transaction.fromUserId, 'transaction:sent', transaction);
  }
  if (transaction.toUserId) {
    emitToUser(transaction.toUserId, 'transaction:received', transaction);
  }
};

// Transaction confirmed
export const emitTransactionConfirmed = (transaction, block) => {
  emitToAll('transaction:confirmed', {
    txId: transaction.txId,
    blockHash: block.hash,
    blockIndex: block.index
  });

  if (transaction.fromUserId) {
    emitToUser(transaction.fromUserId, 'transaction:confirmed', {
      txId: transaction.txId,
      status: 'confirmed'
    });
  }
  if (transaction.toUserId) {
    emitToUser(transaction.toUserId, 'transaction:confirmed', {
      txId: transaction.txId,
      status: 'confirmed'
    });
  }
};

// Mining started
export const emitMiningStarted = (userId, difficulty) => {
  emitToMiners('mining:started', {
    minerId: userId,
    difficulty,
    timestamp: new Date()
  });

  emitToUser(userId, 'mining:status', {
    status: 'started',
    difficulty
  });
};

// Mining completed
export const emitMiningCompleted = (userId, block, reward) => {
  emitToMiners('mining:completed', {
    minerId: userId,
    blockIndex: block.index,
    blockHash: block.hash,
    reward
  });

  emitToUser(userId, 'mining:success', {
    block: {
      index: block.index,
      hash: block.hash
    },
    reward
  });
};

// Leaderboard updated
export const emitLeaderboardUpdated = (category, topEntries) => {
  emitToLeaderboard('leaderboard:updated', {
    category,
    topEntries,
    timestamp: new Date()
  });
};

// Achievement unlocked
export const emitAchievementUnlocked = (userId, achievement) => {
  emitToUser(userId, 'achievement:unlocked', {
    achievement: {
      id: achievement.id,
      name: achievement.name,
      description: achievement.description,
      icon: achievement.icon,
      rarity: achievement.rarity
    },
    timestamp: new Date()
  });

  // Also broadcast to all (without showing username)
  emitToAll('achievement:global', {
    userId,
    achievementName: achievement.name,
    rarity: achievement.rarity
  });
};

// Mempool updated
export const emitMempoolUpdated = (stats) => {
  emitToAll('mempool:updated', {
    ...stats,
    timestamp: new Date()
  });
};

// Network status updated
export const emitNetworkStatusUpdated = (status) => {
  emitToAll('network:status', {
    ...status,
    timestamp: new Date()
  });
};

export default {
  initSocketServer,
  getIO,
  emitToAll,
  emitToUser,
  emitToLeaderboard,
  emitToMiners,
  emitBlockMined,
  emitNewTransaction,
  emitTransactionConfirmed,
  emitMiningStarted,
  emitMiningCompleted,
  emitLeaderboardUpdated,
  emitAchievementUnlocked,
  emitMempoolUpdated,
  emitNetworkStatusUpdated
};

