import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import useMining from '../hooks/useMining';
import { Wrench, Zap, Coins, Hash } from 'lucide-react';
import { formatLargeNumber, formatDuration } from '../utils/formatters';

const MiningGame = () => {
  const {
    isMining,
    hashRate,
    minedBlocks,
    totalCoins,
    difficulty,
    currentNonce,
    currentHash,
    startMining,
    stopMining,
    resetMining,
    setDifficulty
  } = useMining();

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-text-primary mb-2">
            Mining Game
          </h1>
          <p className="text-text-secondary mb-8">
            Experience proof-of-work mining. Adjust difficulty and watch your hash rate!
          </p>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card>
              <div className="flex items-center space-x-3 mb-2">
                <Zap size={20} className="text-accent-gold" />
                <span className="text-sm text-text-secondary">Hash Rate</span>
              </div>
              <p className="text-2xl font-bold text-text-primary">
                {formatLargeNumber(hashRate)} H/s
              </p>
            </Card>

            <Card>
              <div className="flex items-center space-x-3 mb-2">
                <Wrench size={20} className="text-accent-blue" />
                <span className="text-sm text-text-secondary">Blocks Mined</span>
              </div>
              <p className="text-2xl font-bold text-text-primary">
                {minedBlocks}
              </p>
            </Card>

            <Card>
              <div className="flex items-center space-x-3 mb-2">
                <Coins size={20} className="text-accent-green" />
                <span className="text-sm text-text-secondary">Total Coins</span>
              </div>
              <p className="text-2xl font-bold text-text-primary">
                {totalCoins.toFixed(2)}
              </p>
            </Card>

            <Card>
              <div className="flex items-center space-x-3 mb-2">
                <Hash size={20} className="text-accent-red" />
                <span className="text-sm text-text-secondary">Difficulty</span>
              </div>
              <p className="text-2xl font-bold text-text-primary">
                {difficulty}
              </p>
            </Card>
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <Card>
              <h2 className="text-xl font-bold text-text-primary mb-4">
                Mining Controls
              </h2>
              <div className="space-y-4">
                <div className="flex space-x-2">
                  {!isMining ? (
                    <Button
                      variant="success"
                      onClick={startMining}
                      className="flex-1 flex items-center justify-center space-x-2"
                    >
                      <Wrench size={18} />
                      <span>Start Mining</span>
                    </Button>
                  ) : (
                    <Button
                      variant="danger"
                      onClick={stopMining}
                      className="flex-1 flex items-center justify-center space-x-2"
                    >
                      <span>Stop Mining</span>
                    </Button>
                  )}
                  <Button
                    variant="secondary"
                    onClick={resetMining}
                    disabled={isMining}
                    className="flex-1"
                  >
                    Reset
                  </Button>
                </div>
              </div>
            </Card>

            <Card>
              <h2 className="text-xl font-bold text-text-primary mb-4">
                Difficulty Level
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Difficulty: {difficulty}
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={difficulty}
                    onChange={(e) => setDifficulty(parseInt(e.target.value))}
                    className="w-full"
                    disabled={isMining}
                  />
                  <div className="flex justify-between text-xs text-text-secondary mt-1">
                    <span>Easy</span>
                    <span>Hard</span>
                  </div>
                </div>
                <p className="text-sm text-text-secondary">
                  Higher difficulty = More leading zeros required = Slower mining
                </p>
              </div>
            </Card>
          </div>

          {/* Mining Status */}
          {isMining && (
            <Card className="mb-6 bg-gradient-to-r from-accent-blue/10 to-accent-green/10 border-accent-blue/50">
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Wrench 
                    size={32} 
                    className="text-accent-gold animate-spin-slow" 
                  />
                  <Zap 
                    size={16} 
                    className="text-accent-blue absolute -top-1 -right-1 animate-pulse-custom" 
                  />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-text-primary mb-2">
                    Mining in Progress...
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-text-secondary">Current Nonce:</span>
                      <span className="font-mono text-accent-blue font-semibold">
                        {currentNonce.toLocaleString()}
                      </span>
                    </div>
                    {currentHash && (
                      <div>
                        <span className="text-text-secondary">Testing Hash:</span>
                        <p className="font-mono text-xs text-text-primary bg-bg-secondary p-2 rounded mt-1 break-all">
                          {currentHash.substring(0, 32)}...
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Info */}
          <Card className="bg-accent-blue/10 border-accent-blue/50">
            <h3 className="text-lg font-bold text-text-primary mb-2">
              How Mining Works:
            </h3>
            <ul className="space-y-2 text-text-secondary text-sm">
              <li>• Mining involves finding a nonce that produces a hash with required leading zeros</li>
              <li>• Higher difficulty means more zeros required = harder to find</li>
              <li>• Hash rate measures how many hashes you can calculate per second</li>
              <li>• When you find a valid hash, you mine a block and earn coins</li>
              <li>• This simulates the proof-of-work consensus mechanism used by Bitcoin</li>
            </ul>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default MiningGame;

