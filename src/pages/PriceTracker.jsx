import { useState } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Card from '../components/ui/Card';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import useCryptoPrice from '../hooks/useCryptoPrice';
import { TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';
import { formatCurrency, formatPercentage } from '../utils/formatters';

const PriceTracker = () => {
  const { coins, loading, error, refreshPrices } = useCryptoPrice();
  const [selectedTimeframe, setSelectedTimeframe] = useState('24h');

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-text-primary mb-2">
                Price Tracker
              </h1>
              <p className="text-text-secondary">
                Real-time cryptocurrency prices and market data
              </p>
            </div>
            <button
              onClick={refreshPrices}
              className="p-2 hover:bg-bg-card rounded transition-colors"
              title="Refresh prices"
            >
              <RefreshCw size={24} className="text-text-secondary" />
            </button>
          </div>

          {/* Timeframe Selector */}
          <div className="flex space-x-2 mb-6">
            {['24h', '7d', '30d', '1y'].map((timeframe) => (
              <button
                key={timeframe}
                onClick={() => setSelectedTimeframe(timeframe)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  selectedTimeframe === timeframe
                    ? 'bg-accent-blue text-white'
                    : 'bg-bg-card text-text-secondary hover:text-text-primary'
                }`}
              >
                {timeframe}
              </button>
            ))}
          </div>

          {loading && (
            <div className="flex justify-center py-12">
              <LoadingSpinner size="lg" />
            </div>
          )}

          {error && (
            <Card className="bg-accent-red/10 border-accent-red/50">
              <p className="text-accent-red">Error: {error}</p>
            </Card>
          )}

          {!loading && !error && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {coins.map((coin) => (
                <Card key={coin.id} className="hover:scale-105 transition-transform">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <img
                        src={coin.image}
                        alt={coin.name}
                        className="w-10 h-10 rounded-full"
                      />
                      <div>
                        <h3 className="font-bold text-text-primary">{coin.name}</h3>
                        <p className="text-sm text-text-secondary uppercase">
                          {coin.symbol}
                        </p>
                      </div>
                    </div>
                    {coin.price_change_percentage_24h >= 0 ? (
                      <TrendingUp size={20} className="text-accent-green" />
                    ) : (
                      <TrendingDown size={20} className="text-accent-red" />
                    )}
                  </div>

                  <div className="space-y-2">
                    <div>
                      <p className="text-2xl font-bold text-text-primary">
                        {formatCurrency(coin.current_price)}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span
                        className={`text-sm font-semibold ${
                          coin.price_change_percentage_24h >= 0
                            ? 'text-accent-green'
                            : 'text-accent-red'
                        }`}
                      >
                        {formatPercentage(coin.price_change_percentage_24h)}
                      </span>
                      <span className="text-xs text-text-secondary">24h</span>
                    </div>
                    <div className="text-xs text-text-secondary">
                      Market Cap: {formatCurrency(coin.market_cap)}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PriceTracker;

