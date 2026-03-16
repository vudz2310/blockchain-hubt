import { useState, useEffect } from 'react';
import { Trophy, TrendingUp, Coins, Award } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Card from '../components/ui/Card';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { 
  getOverallLeaderboard, 
  getMiningLeaderboard, 
  getXPLeaderboard, 
  getWealthLeaderboard,
  getUserRankings
} from '../services/backendAPI';
import { useAuth } from '../context/AuthContext';
import socketService from '../services/socketService';

const Leaderboard = () => {
  const { user, isAuthenticated } = useAuth();
  const [category, setCategory] = useState('overall');
  const [leaderboard, setLeaderboard] = useState([]);
  const [userRankings, setUserRankings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const categories = [
    { id: 'overall', name: 'Tổng Hợp', icon: Trophy, color: 'text-accent-gold' },
    { id: 'mining', name: 'Đào Coin', icon: Award, color: 'text-accent-blue' },
    { id: 'xp', name: 'Học Tập', icon: TrendingUp, color: 'text-accent-green' },
    { id: 'wealth', name: 'Giàu Nhất', icon: Coins, color: 'text-accent-gold' }
  ];

  useEffect(() => {
    fetchLeaderboard();
    
    if (isAuthenticated && user) {
      fetchUserRankings();
    }

    // Join leaderboard room for real-time updates
    socketService.joinLeaderboard();
    socketService.onLeaderboardUpdated(handleLeaderboardUpdate);

    return () => {
      socketService.leaveLeaderboard();
      socketService.offLeaderboardUpdated(handleLeaderboardUpdate);
    };
  }, [category, isAuthenticated, user]);

  const handleLeaderboardUpdate = (data) => {
    if (data.category === category || category === 'overall') {
      console.log('Leaderboard updated:', data);
      fetchLeaderboard();
    }
  };

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      setError(null);
      
      let response;
      switch (category) {
        case 'mining':
          response = await getMiningLeaderboard(100);
          break;
        case 'xp':
          response = await getXPLeaderboard(100);
          break;
        case 'wealth':
          response = await getWealthLeaderboard(100);
          break;
        default:
          response = await getOverallLeaderboard(100);
      }
      
      setLeaderboard(response.leaderboard || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserRankings = async () => {
    try {
      const response = await getUserRankings(user.id);
      setUserRankings(response.rankings);
    } catch (err) {
      console.error('Failed to load user rankings:', err);
    }
  };

  const getRankColor = (rank) => {
    if (rank === 1) return 'text-accent-gold';
    if (rank === 2) return 'text-gray-400';
    if (rank === 3) return 'text-orange-400';
    return 'text-text-secondary';
  };

  const getRankBadge = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const formatNumber = (num) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toFixed(0);
  };

  const getStatValue = (entry) => {
    switch (category) {
      case 'mining':
        return `${formatNumber(entry.totalBlocksMined)} blocks | ${formatNumber(entry.totalCoinsEarned)} coins`;
      case 'xp':
        return `${formatNumber(entry.totalXP)} XP | Level ${entry.level}`;
      case 'wealth':
        return `${formatNumber(entry.currentBalance)} coins`;
      default:
        return `${formatNumber(entry.overallScore)} điểm`;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold text-text-primary mb-2">
            🏆 Bảng Xếp Hạng
          </h1>
          <p className="text-text-secondary mb-8">
            Xem ai đang dẫn đầu trong cộng đồng CryptoLearn Hub
          </p>

          {/* User Rankings Summary */}
          {isAuthenticated && userRankings && (
            <Card className="mb-6 bg-gradient-to-r from-accent-blue/10 to-accent-green/10">
              <h3 className="text-xl font-bold text-text-primary mb-4">
                📊 Xếp Hạng Của Bạn
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent-gold">
                    #{userRankings.miningRank || 'N/A'}
                  </div>
                  <div className="text-sm text-text-secondary">Đào Coin</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent-green">
                    #{userRankings.xpRank || 'N/A'}
                  </div>
                  <div className="text-sm text-text-secondary">XP</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent-blue">
                    #{userRankings.wealthRank || 'N/A'}
                  </div>
                  <div className="text-sm text-text-secondary">Giàu Nhất</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent-gold">
                    {formatNumber(userRankings.overallScore)}
                  </div>
                  <div className="text-sm text-text-secondary">Tổng Điểm</div>
                </div>
              </div>
            </Card>
          )}

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 mb-6">
            {categories.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                    category === cat.id
                      ? 'bg-accent-blue text-white'
                      : 'bg-bg-secondary text-text-secondary hover:bg-bg-card'
                  }`}
                >
                  <Icon size={18} className={category === cat.id ? '' : cat.color} />
                  {cat.name}
                </button>
              );
            })}
          </div>

          {/* Leaderboard */}
          <Card>
            {loading ? (
              <div className="flex justify-center py-12">
                <LoadingSpinner />
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <p className="text-red-500 mb-4">{error}</p>
                <button
                  onClick={fetchLeaderboard}
                  className="px-4 py-2 bg-accent-blue text-white rounded-lg hover:bg-accent-blue/80"
                >
                  Thử Lại
                </button>
              </div>
            ) : leaderboard.length === 0 ? (
              <div className="text-center py-12 text-text-secondary">
                Chưa có dữ liệu xếp hạng
              </div>
            ) : (
              <div className="space-y-2">
                {leaderboard.map((entry, index) => {
                  const rank = index + 1;
                  const isCurrentUser = user && entry.userId === user.id;
                  
                  return (
                    <div
                      key={entry.userId || index}
                      className={`flex items-center gap-4 p-4 rounded-lg transition-colors ${
                        isCurrentUser
                          ? 'bg-accent-blue/20 border-2 border-accent-blue'
                          : 'bg-bg-secondary hover:bg-bg-card'
                      }`}
                    >
                      <div className={`text-2xl font-bold w-16 text-center ${getRankColor(rank)}`}>
                        {getRankBadge(rank)}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-lg font-bold text-text-primary">
                            {entry.username}
                          </h4>
                          {isCurrentUser && (
                            <span className="px-2 py-1 bg-accent-blue text-white text-xs rounded-full">
                              Bạn
                            </span>
                          )}
                        </div>
                        <p className="text-text-secondary text-sm">
                          {getStatValue(entry)}
                        </p>
                      </div>

                      {entry.achievementsUnlocked > 0 && (
                        <div className="text-right">
                          <div className="text-sm text-text-secondary">
                            🏆 {entry.achievementsUnlocked} thành tích
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Leaderboard;

