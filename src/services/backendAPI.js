// Backend API service
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  
  failedQueue = [];
};

/**
 * Create axios instance with default config
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Handle token expiration and refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If error is 401 and we haven't tried to refresh yet
    if (error.response?.status === 401 && error.response?.data?.code === 'TOKEN_EXPIRED' && !originalRequest._retry) {
      if (isRefreshing) {
        // If already refreshing, queue this request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        }).catch(err => {
          return Promise.reject(err);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem('refreshToken');

      if (!refreshToken) {
        // No refresh token, logout
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(error);
      }

      try {
        const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
          refreshToken
        });

        const { accessToken, refreshToken: newRefreshToken } = response.data;

        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', newRefreshToken);

        api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;

        processQueue(null, accessToken);
        isRefreshing = false;

        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        isRefreshing = false;

        // Refresh failed, logout
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/login';

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth APIs
export const register = async (username, email, password) => {
  const response = await api.post('/auth/register', { username, email, password });
  if (response.data.accessToken) {
    localStorage.setItem('accessToken', response.data.accessToken);
    localStorage.setItem('refreshToken', response.data.refreshToken);
  }
  return response.data;
};

export const login = async (email, password) => {
  const response = await api.post('/auth/login', { email, password });
  if (response.data.accessToken) {
    localStorage.setItem('accessToken', response.data.accessToken);
    localStorage.setItem('refreshToken', response.data.refreshToken);
  }
  return response.data;
};

export const refreshAccessToken = async () => {
  const refreshToken = localStorage.getItem('refreshToken');
  if (!refreshToken) throw new Error('No refresh token');
  
  const response = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
  
  if (response.data.accessToken) {
    localStorage.setItem('accessToken', response.data.accessToken);
    localStorage.setItem('refreshToken', response.data.refreshToken);
  }
  
  return response.data;
};

export const logout = async () => {
  try {
    await api.post('/auth/logout');
  } catch (error) {
    // Ignore error on logout
  } finally {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }
};

export const getCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

// Block APIs
export const getBlocks = async (limit = 50, skip = 0) => {
  const response = await api.get('/blocks', { params: { limit, skip } });
  return response.data;
};

export const getBlockByIndex = async (index) => {
  const response = await api.get(`/blocks/${index}`);
  return response.data;
};

export const createBlock = async (blockData) => {
  const response = await api.post('/blocks', blockData);
  return response.data;
};

export const getUserBlocks = async (userId) => {
  const response = await api.get(`/blocks/user/${userId}`);
  return response.data;
};

export const exportBlockchain = async () => {
  const response = await api.get('/blocks/export');
  return response.data;
};

export const importBlockchain = async (chainData) => {
  const response = await api.post('/blocks/import', { chain: chainData });
  return response.data;
};

// Transaction APIs
export const getTransactions = async (limit = 50, skip = 0, status) => {
  const response = await api.get('/transactions', { params: { limit, skip, status } });
  return response.data;
};

export const getTransactionById = async (txId) => {
  const response = await api.get(`/transactions/${txId}`);
  return response.data;
};

export const getTransactionsByAddress = async (address, type) => {
  const response = await api.get(`/transactions/address/${address}`, { params: { type } });
  return response.data;
};

export const createTransaction = async (transactionData) => {
  const response = await api.post('/transactions', transactionData);
  return response.data;
};

export const updateTransactionStatus = async (txId, status, blockHash, blockIndex) => {
  const response = await api.patch(`/transactions/${txId}/status`, { status, blockHash, blockIndex });
  return response.data;
};

// Mempool APIs
export const getMempoolTransactions = async (limit = 50, skip = 0, status = 'pending') => {
  const response = await api.get('/mempool', { params: { limit, skip, status } });
  return response.data;
};

export const addToMempool = async (transactionData) => {
  const response = await api.post('/mempool', transactionData);
  return response.data;
};

export const pickTransactionsForMining = async (limit = 5) => {
  const response = await api.post('/mempool/pick', null, { params: { limit } });
  return response.data;
};

export const confirmTransactions = async (txIds, blockHash, blockIndex) => {
  const response = await api.post('/mempool/confirm', { txIds, blockHash, blockIndex });
  return response.data;
};

export const getMempoolStats = async () => {
  const response = await api.get('/mempool/stats/overview');
  return response.data;
};

// Lesson APIs
export const getLessons = async () => {
  const response = await api.get('/lessons');
  return response.data;
};

export const getLessonById = async (id) => {
  const response = await api.get(`/lessons/${id}`);
  return response.data;
};

export const getUserProgress = async (userId) => {
  const response = await api.get(`/lessons/progress/${userId}`);
  return response.data;
};

export const saveLessonProgress = async (lessonId, progressData) => {
  const response = await api.post(`/lessons/${lessonId}/progress`, progressData);
  return response.data;
};

// Leaderboard APIs
export const getOverallLeaderboard = async (limit = 100, skip = 0) => {
  const response = await api.get('/leaderboard/overall', { params: { limit, skip } });
  return response.data;
};

export const getMiningLeaderboard = async (limit = 100, skip = 0) => {
  const response = await api.get('/leaderboard/mining', { params: { limit, skip } });
  return response.data;
};

export const getXPLeaderboard = async (limit = 100, skip = 0) => {
  const response = await api.get('/leaderboard/xp', { params: { limit, skip } });
  return response.data;
};

export const getWealthLeaderboard = async (limit = 100, skip = 0) => {
  const response = await api.get('/leaderboard/wealth', { params: { limit, skip } });
  return response.data;
};

export const getUserRankings = async (userId) => {
  const response = await api.get(`/leaderboard/user/${userId}`);
  return response.data;
};

export const updateLeaderboard = async (userId) => {
  const response = await api.post(`/leaderboard/update/${userId}`);
  return response.data;
};

// Achievement APIs
export const getAchievements = async (category) => {
  const response = await api.get('/achievements', { params: { category } });
  return response.data;
};

export const getUserAchievements = async (userId) => {
  const response = await api.get(`/achievements/user/${userId}`);
  return response.data;
};

export const checkAchievements = async (userId) => {
  const response = await api.post(`/achievements/check/${userId}`);
  return response.data;
};

// Network APIs
export const getNetworkStatus = async () => {
  const response = await api.get('/network');
  return response.data;
};

export const getNetworkHealth = async () => {
  const response = await api.get('/network/health');
  return response.data;
};

export const getNetworkHistory = async (days = 7) => {
  const response = await api.get('/network/history', { params: { days } });
  return response.data;
};

// Wallet APIs
export const getMyWallet = async () => {
  const response = await api.get('/wallet/me');
  return response.data;
};

export const transferCoins = async (toAddress, amount, privateKey) => {
  const response = await api.post('/wallet/transfer', {
    toAddress,
    amount,
    privateKey
  });
  return response.data;
};

export const getWalletTransactions = async () => {
  const response = await api.get('/wallet/transactions');
  return response.data;
};

export const getWalletBalance = async () => {
  const response = await api.get('/wallet/balance');
  return response.data;
};

export const findUserByAddress = async (address) => {
  const response = await api.get(`/wallet/address/${address}`);
  return response.data;
};

export default api;

