import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const COINGECKO_API = 'https://api.coingecko.com/api/v3';

const useCryptoPrice = () => {
  const [coins, setCoins] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [watchlist, setWatchlist] = useState([]);

  const fetchTopCoins = useCallback(async (limit = 10) => {
    setLoading(true);
    setError(null);

    try {
      const response = await axios.get(
        `${COINGECKO_API}/coins/markets`,
        {
          params: {
            vs_currency: 'usd',
            order: 'market_cap_desc',
            per_page: limit,
            page: 1,
            sparkline: true
          }
        }
      );

      setCoins(response.data);
    } catch (err) {
      setError(err.message || 'Failed to fetch coin prices');
      console.error('Error fetching coins:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCoinPrice = useCallback(async (coinId) => {
    try {
      const response = await axios.get(
        `${COINGECKO_API}/simple/price`,
        {
          params: {
            ids: coinId,
            vs_currencies: 'usd',
            include_24hr_change: true
          }
        }
      );

      return response.data[coinId];
    } catch (err) {
      console.error('Error fetching coin price:', err);
      throw err;
    }
  }, []);

  const fetchCoinHistory = useCallback(async (coinId, days = 7) => {
    try {
      const response = await axios.get(
        `${COINGECKO_API}/coins/${coinId}/market_chart`,
        {
          params: {
            vs_currency: 'usd',
            days
          }
        }
      );

      return response.data.prices.map(([timestamp, price]) => ({
        timestamp,
        price
      }));
    } catch (err) {
      console.error('Error fetching coin history:', err);
      throw err;
    }
  }, []);

  const searchCoins = useCallback(async (query) => {
    if (!query || query.trim() === '') {
      return [];
    }

    try {
      const response = await axios.get(
        `${COINGECKO_API}/search`,
        {
          params: {
            query: query.trim()
          }
        }
      );

      return response.data.coins || [];
    } catch (err) {
      console.error('Error searching coins:', err);
      return [];
    }
  }, []);

  const refreshPrices = useCallback(() => {
    if (watchlist.length > 0) {
      fetchTopCoins(50); // Fetch more to cover watchlist
    } else {
      fetchTopCoins(10);
    }
  }, [watchlist.length, fetchTopCoins]);

  const addToWatchlist = useCallback((coinId) => {
    setWatchlist(prev => {
      if (prev.includes(coinId)) {
        return prev;
      }
      return [...prev, coinId];
    });
  }, []);

  const removeFromWatchlist = useCallback((coinId) => {
    setWatchlist(prev => prev.filter(id => id !== coinId));
  }, []);

  useEffect(() => {
    fetchTopCoins(10);
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      refreshPrices();
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchTopCoins, refreshPrices]);

  return {
    coins,
    loading,
    error,
    watchlist,
    fetchTopCoins,
    fetchCoinPrice,
    fetchCoinHistory,
    searchCoins,
    refreshPrices,
    addToWatchlist,
    removeFromWatchlist
  };
};

export default useCryptoPrice;

