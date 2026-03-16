import { createContext, useContext, useState, useEffect } from 'react';
import { register, login, logout as apiLogout, refreshAccessToken, getCurrentUser } from '../services/backendAPI';
import socketService from '../services/socketService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    const loadUser = async () => {
      const savedAccessToken = localStorage.getItem('accessToken');
      const savedRefreshToken = localStorage.getItem('refreshToken');

      if (savedAccessToken && savedRefreshToken) {
        setAccessToken(savedAccessToken);
        
        // Try to fetch fresh user data from server
        try {
          const response = await getCurrentUser();
          setUser(response.user);
          localStorage.setItem('user', JSON.stringify(response.user));
          
          // Connect to WebSocket
          socketService.connect(savedAccessToken);
        } catch (error) {
          console.error('Failed to load user:', error);
          
          // Fallback to localStorage if server fails
          const savedUser = localStorage.getItem('user');
          if (savedUser) {
            setUser(JSON.parse(savedUser));
            socketService.connect(savedAccessToken);
          } else {
            // If everything fails, logout
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            setAccessToken(null);
          }
        }
      }
      setLoading(false);
    };

    loadUser();
  }, []);

  // Setup auto-refresh token before it expires
  useEffect(() => {
    if (!accessToken) return;

    // Refresh token every 10 minutes (access token expires in 15 minutes)
    const refreshInterval = setInterval(async () => {
      try {
        const response = await refreshAccessToken();
        setAccessToken(response.accessToken);
        console.log('✅ Token refreshed automatically');
      } catch (error) {
        console.error('❌ Auto refresh failed:', error);
        // If refresh fails, logout
        logout();
      }
    }, 10 * 60 * 1000); // 10 minutes

    return () => clearInterval(refreshInterval);
  }, [accessToken]);

  const signUp = async (username, email, password) => {
    try {
      const response = await register(username, email, password);
      setAccessToken(response.accessToken);
      setUser(response.user);
      localStorage.setItem('accessToken', response.accessToken);
      localStorage.setItem('refreshToken', response.refreshToken);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      // Connect to WebSocket
      socketService.connect(response.accessToken);
      
      return { success: true, data: response };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Registration failed'
      };
    }
  };

  const signIn = async (email, password) => {
    try {
      const response = await login(email, password);
      setAccessToken(response.accessToken);
      setUser(response.user);
      localStorage.setItem('accessToken', response.accessToken);
      localStorage.setItem('refreshToken', response.refreshToken);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      // Connect to WebSocket
      socketService.connect(response.accessToken);
      
      return { success: true, data: response };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Login failed'
      };
    }
  };

  const logout = async () => {
    try {
      await apiLogout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Disconnect WebSocket
      socketService.disconnect();
      
      setAccessToken(null);
      setUser(null);
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    }
  };

  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const value = {
    user,
    accessToken,
    loading,
    signUp,
    signIn,
    logout,
    updateUser,
    isAuthenticated: !!accessToken
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

