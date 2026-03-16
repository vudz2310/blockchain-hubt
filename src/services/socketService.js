import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001';

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
  }

  connect(token = null) {
    if (this.socket?.connected) {
      return this.socket;
    }

    const accessToken = token || localStorage.getItem('accessToken');

    this.socket = io(SOCKET_URL, {
      auth: {
        token: accessToken
      },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });

    this.socket.on('connect', () => {
      console.log('✅ WebSocket connected:', this.socket.id);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('❌ WebSocket disconnected:', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
    });

    this.socket.on('welcome', (data) => {
      console.log('👋 Welcome message:', data);
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.listeners.clear();
    }
  }

  isConnected() {
    return this.socket?.connected || false;
  }

  // Event listeners
  on(event, callback) {
    if (!this.socket) {
      console.warn('Socket not connected. Call connect() first.');
      return;
    }

    this.socket.on(event, callback);
    
    // Store listener for cleanup
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  off(event, callback) {
    if (!this.socket) return;

    if (callback) {
      this.socket.off(event, callback);
      
      // Remove from stored listeners
      const eventListeners = this.listeners.get(event);
      if (eventListeners) {
        const index = eventListeners.indexOf(callback);
        if (index > -1) {
          eventListeners.splice(index, 1);
        }
      }
    } else {
      this.socket.off(event);
      this.listeners.delete(event);
    }
  }

  emit(event, data) {
    if (!this.socket) {
      console.warn('Socket not connected. Call connect() first.');
      return;
    }

    this.socket.emit(event, data);
  }

  // Room management
  joinLeaderboard() {
    this.emit('join:leaderboard');
  }

  leaveLeaderboard() {
    this.emit('leave:leaderboard');
  }

  joinMining() {
    this.emit('join:mining');
  }

  leaveMining() {
    this.emit('leave:mining');
  }

  // Specific event listeners

  // Block events
  onBlockMined(callback) {
    this.on('block:mined', callback);
  }

  offBlockMined(callback) {
    this.off('block:mined', callback);
  }

  // Transaction events
  onNewTransaction(callback) {
    this.on('transaction:new', callback);
  }

  offNewTransaction(callback) {
    this.off('transaction:new', callback);
  }

  onTransactionConfirmed(callback) {
    this.on('transaction:confirmed', callback);
  }

  offTransactionConfirmed(callback) {
    this.off('transaction:confirmed', callback);
  }

  onTransactionSent(callback) {
    this.on('transaction:sent', callback);
  }

  onTransactionReceived(callback) {
    this.on('transaction:received', callback);
  }

  // Mining events
  onMiningStarted(callback) {
    this.on('mining:started', callback);
  }

  onMiningCompleted(callback) {
    this.on('mining:completed', callback);
  }

  onMiningStatus(callback) {
    this.on('mining:status', callback);
  }

  onMiningSuccess(callback) {
    this.on('mining:success', callback);
  }

  // Leaderboard events
  onLeaderboardUpdated(callback) {
    this.on('leaderboard:updated', callback);
  }

  offLeaderboardUpdated(callback) {
    this.off('leaderboard:updated', callback);
  }

  // Achievement events
  onAchievementUnlocked(callback) {
    this.on('achievement:unlocked', callback);
  }

  offAchievementUnlocked(callback) {
    this.off('achievement:unlocked', callback);
  }

  onAchievementGlobal(callback) {
    this.on('achievement:global', callback);
  }

  // Mempool events
  onMempoolUpdated(callback) {
    this.on('mempool:updated', callback);
  }

  offMempoolUpdated(callback) {
    this.off('mempool:updated', callback);
  }

  // Network events
  onNetworkStatus(callback) {
    this.on('network:status', callback);
  }

  offNetworkStatus(callback) {
    this.off('network:status', callback);
  }
}

// Create singleton instance
const socketService = new SocketService();

export default socketService;

