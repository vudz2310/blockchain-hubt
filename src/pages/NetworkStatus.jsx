import { useState, useEffect } from 'react';
import { Activity, Database, Users, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Card from '../components/ui/Card';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { getNetworkStatus, getNetworkHealth } from '../services/backendAPI';
import socketService from '../services/socketService';

const NetworkStatus = () => {
  const [status, setStatus] = useState(null);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  useEffect(() => {
    fetchNetworkData();
    
    // Setup real-time updates
    socketService.onNetworkStatus(handleNetworkUpdate);

    // Auto refresh every 30 seconds
    const interval = setInterval(fetchNetworkData, 30000);

    return () => {
      clearInterval(interval);
      socketService.offNetworkStatus(handleNetworkUpdate);
    };
  }, []);

  const handleNetworkUpdate = (data) => {
    console.log('Network status updated:', data);
    setStatus(data);
    setLastUpdate(new Date());
  };

  const fetchNetworkData = async () => {
    try {
      setLoading(true);
      const [statusData, healthData] = await Promise.all([
        getNetworkStatus(),
        getNetworkHealth()
      ]);
      
      setStatus(statusData);
      setHealth(healthData);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Failed to fetch network data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getHealthColor = (score) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 50) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getHealthIcon = (score) => {
    if (score >= 80) return <CheckCircle className="text-green-500" />;
    return <AlertCircle className="text-yellow-500" />;
  };

  if (loading && !status) {
    return (
      <div className="min-h-screen flex flex-col bg-bg-primary">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <LoadingSpinner />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-bold text-text-primary mb-2">
                🌐 Trạng Thái Mạng Lưới
              </h1>
              <p className="text-text-secondary">
                Theo dõi sức khỏe và hoạt động của blockchain
              </p>
            </div>
            <button
              onClick={fetchNetworkData}
              className="px-4 py-2 bg-accent-blue text-white rounded-lg hover:bg-accent-blue/80 transition-colors"
            >
              🔄 Làm Mới
            </button>
          </div>

          {/* Health Status */}
          {health && (
            <Card className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-text-primary flex items-center gap-2">
                  {getHealthIcon(health.healthScore)}
                  Sức Khỏe Mạng Lưới
                </h2>
                <div className="text-right">
                  <div className={`text-3xl font-bold ${getHealthColor(health.healthScore)}`}>
                    {health.healthScore}/100
                  </div>
                  <div className="text-sm text-text-secondary uppercase">
                    {health.status}
                  </div>
                </div>
              </div>

              {health.issues && health.issues.length > 0 && (
                <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                  <h3 className="font-bold text-yellow-500 mb-2">⚠️ Vấn Đề:</h3>
                  <ul className="list-disc list-inside space-y-1 text-text-secondary">
                    {health.issues.map((issue, index) => (
                      <li key={index}>{issue}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid grid-cols-3 gap-4 mt-4">
                <div className="text-center">
                  <div className={`text-xl font-bold ${health.checks?.database ? 'text-green-500' : 'text-red-500'}`}>
                    {health.checks?.database ? '✓' : '✗'}
                  </div>
                  <div className="text-sm text-text-secondary">Database</div>
                </div>
                <div className="text-center">
                  <div className={`text-xl font-bold ${health.checks?.recentActivity ? 'text-green-500' : 'text-red-500'}`}>
                    {health.checks?.recentActivity ? '✓' : '✗'}
                  </div>
                  <div className="text-sm text-text-secondary">Hoạt Động</div>
                </div>
                <div className="text-center">
                  <div className={`text-xl font-bold ${health.checks?.mempoolHealthy ? 'text-green-500' : 'text-red-500'}`}>
                    {health.checks?.mempoolHealthy ? '✓' : '✗'}
                  </div>
                  <div className="text-sm text-text-secondary">Mempool</div>
                </div>
              </div>
            </Card>
          )}

          {status && (
            <>
              {/* Blockchain Stats */}
              <Card className="mb-6">
                <h2 className="text-2xl font-bold text-text-primary mb-4 flex items-center gap-2">
                  <Database size={24} />
                  Blockchain
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <div className="text-3xl font-bold text-accent-blue">
                      {status.blockchain.totalBlocks}
                    </div>
                    <div className="text-sm text-text-secondary">Tổng Blocks</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-accent-green">
                      {status.blockchain.currentDifficulty}
                    </div>
                    <div className="text-sm text-text-secondary">Độ Khó</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-accent-gold">
                      {status.blockchain.averageBlockTime}s
                    </div>
                    <div className="text-sm text-text-secondary">Thời Gian TB</div>
                  </div>
                  <div>
                    <div className={`text-3xl font-bold ${status.blockchain.isChainValid ? 'text-green-500' : 'text-red-500'}`}>
                      {status.blockchain.isChainValid ? '✓' : '✗'}
                    </div>
                    <div className="text-sm text-text-secondary">Tính Hợp Lệ</div>
                  </div>
                </div>
                
                <div className="mt-4 p-3 bg-bg-secondary rounded-lg">
                  <div className="text-sm text-text-secondary mb-1">Block Mới Nhất:</div>
                  <div className="font-mono text-xs text-accent-blue break-all">
                    {status.blockchain.latestBlockHash}
                  </div>
                </div>
              </Card>

              {/* Transaction Stats */}
              <Card className="mb-6">
                <h2 className="text-2xl font-bold text-text-primary mb-4 flex items-center gap-2">
                  <Activity size={24} />
                  Giao Dịch
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <div className="text-3xl font-bold text-text-primary">
                      {status.transactions.total}
                    </div>
                    <div className="text-sm text-text-secondary">Tổng</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-green-500">
                      {status.transactions.confirmed}
                    </div>
                    <div className="text-sm text-text-secondary">Đã Xác Nhận</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-yellow-500">
                      {status.transactions.pending}
                    </div>
                    <div className="text-sm text-text-secondary">Đang Chờ</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-red-500">
                      {status.transactions.failed}
                    </div>
                    <div className="text-sm text-text-secondary">Thất Bại</div>
                  </div>
                </div>
              </Card>

              {/* Mempool Stats */}
              <Card className="mb-6">
                <h2 className="text-2xl font-bold text-text-primary mb-4 flex items-center gap-2">
                  <TrendingUp size={24} />
                  Mempool
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <div className="text-3xl font-bold text-accent-blue">
                      {status.mempool.pending}
                    </div>
                    <div className="text-sm text-text-secondary">Đang Chờ</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-accent-green">
                      {status.mempool.picked}
                    </div>
                    <div className="text-sm text-text-secondary">Đã Chọn</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-text-primary">
                      {status.mempool.capacity}
                    </div>
                    <div className="text-sm text-text-secondary">Dung Lượng</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-accent-gold">
                      {status.mempool.utilizationPercent}%
                    </div>
                    <div className="text-sm text-text-secondary">Sử Dụng</div>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="h-2 bg-bg-secondary rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        status.mempool.utilizationPercent > 80
                          ? 'bg-red-500'
                          : status.mempool.utilizationPercent > 50
                          ? 'bg-yellow-500'
                          : 'bg-green-500'
                      }`}
                      style={{ width: `${status.mempool.utilizationPercent}%` }}
                    />
                  </div>
                </div>
              </Card>

              {/* Network Stats */}
              <Card>
                <h2 className="text-2xl font-bold text-text-primary mb-4 flex items-center gap-2">
                  <Users size={24} />
                  Mạng Lưới
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div>
                    <div className="text-3xl font-bold text-accent-blue">
                      {status.network.totalUsers}
                    </div>
                    <div className="text-sm text-text-secondary">Người Dùng</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-accent-green">
                      {status.network.activeMiners}
                    </div>
                    <div className="text-sm text-text-secondary">Thợ Đào</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-accent-gold">
                      {status.network.totalCoinsInCirculation}
                    </div>
                    <div className="text-sm text-text-secondary">Tổng Coins</div>
                  </div>
                </div>
              </Card>

              {/* Last Update */}
              <div className="mt-6 text-center text-text-secondary text-sm">
                Cập nhật lần cuối: {lastUpdate.toLocaleString('vi-VN')}
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default NetworkStatus;

