import axios from 'axios';

const COINGECKO_API = 'https://api.coingecko.com/api/v3';

/**
 * Fetch top cryptocurrencies by market cap
 */
export const getTopCoins = async (limit = 10) => {
  try {
    const response = await axios.get(`${COINGECKO_API}/coins/markets`, {
      params: {
        vs_currency: 'usd',
        order: 'market_cap_desc',
        per_page: limit,
        page: 1,
        sparkline: true
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching top coins:', error);
    throw error;
  }
};

/**
 * Fetch coin price by ID
 */
export const getCoinPrice = async (coinId) => {
  try {
    const response = await axios.get(`${COINGECKO_API}/simple/price`, {
      params: {
        ids: coinId,
        vs_currencies: 'usd',
        include_24hr_change: true
      }
    });
    return response.data[coinId];
  } catch (error) {
    console.error('Error fetching coin price:', error);
    throw error;
  }
};

/**
 * Fetch historical price data
 */
export const getCoinHistory = async (coinId, days = 7) => {
  try {
    const response = await axios.get(`${COINGECKO_API}/coins/${coinId}/market_chart`, {
      params: {
        vs_currency: 'usd',
        days
      }
    });
    return response.data.prices.map(([timestamp, price]) => ({
      timestamp,
      price
    }));
  } catch (error) {
    console.error('Error fetching coin history:', error);
    throw error;
  }
};

/**
 * Search for coins
 */
export const searchCoins = async (query) => {
  try {
    const response = await axios.get(`${COINGECKO_API}/search`, {
      params: {
        query: query.trim()
      }
    });
    return response.data.coins || [];
  } catch (error) {
    console.error('Error searching coins:', error);
    return [];
  }
};

