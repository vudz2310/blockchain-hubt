import { useState } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import AddBlockForm from '../components/features/blockchain/AddBlockForm';
import BlockchainChain from '../components/features/blockchain/BlockchainChain';
import MiningAnimation from '../components/features/blockchain/MiningAnimation';
import HashDisplay from '../components/features/blockchain/HashDisplay';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import useBlockchain from '../hooks/useBlockchain';
import { AlertCircle, CheckCircle, RotateCcw } from 'lucide-react';

const BlockchainSimulator = () => {
  const [difficulty, setDifficulty] = useState(2);
  const {
    blockchain,
    addBlock,
    tamperBlock,
    resetBlockchain,
    isChainValid,
    isMining,
    miningProgress,
    currentNonce
  } = useBlockchain(difficulty);

  const lastBlock = blockchain[blockchain.length - 1];

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-text-primary mb-2">
              Blockchain Simulator
            </h1>
            <p className="text-text-secondary">
              Create and visualize blockchain blocks. Learn how blocks are linked together and validated.
            </p>
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Mining Difficulty: {difficulty}
              </label>
              <input
                type="range"
                min="1"
                max="4"
                value={difficulty}
                onChange={(e) => setDifficulty(parseInt(e.target.value))}
                className="w-full"
                disabled={isMining}
              />
              <div className="flex justify-between text-xs text-text-secondary mt-1">
                <span>Easy</span>
                <span>Hard</span>
              </div>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary">Chain Status</p>
                  <div className="flex items-center space-x-2 mt-1">
                    {isChainValid ? (
                      <>
                        <CheckCircle size={20} className="text-accent-green" />
                        <span className="text-accent-green font-semibold">Valid</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle size={20} className="text-accent-red" />
                        <span className="text-accent-red font-semibold">Invalid</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-text-secondary">Blocks</p>
                  <p className="text-2xl font-bold text-text-primary">{blockchain.length}</p>
                </div>
              </div>
            </Card>

            <Card>
              <Button
                variant="secondary"
                onClick={resetBlockchain}
                disabled={isMining}
                className="w-full flex items-center justify-center space-x-2"
              >
                <RotateCcw size={18} />
                <span>Reset Chain</span>
              </Button>
            </Card>
          </div>

          {/* Add Block Form */}
          <div className="mb-6">
            <AddBlockForm
              onAddBlock={addBlock}
              isMining={isMining}
              disabled={!isChainValid}
            />
          </div>

          {/* Mining Animation */}
          {isMining && (
            <div className="mb-6">
              <MiningAnimation
                isMining={isMining}
                currentNonce={currentNonce}
                progress={miningProgress}
              />
            </div>
          )}

          {/* Blockchain Chain */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-text-primary mb-4">
              Blockchain Chain
            </h2>
            <BlockchainChain
              blocks={blockchain}
              onTamper={tamperBlock}
            />
          </div>

          {/* Last Block Hash */}
          {lastBlock && (
            <div className="mb-6">
              <HashDisplay
                hash={lastBlock.hash}
                type={lastBlock.isValid !== false ? 'valid' : 'invalid'}
                label="Last Block Hash"
              />
            </div>
          )}

          {/* Info Card */}
          <Card className="bg-accent-blue/10 border-accent-blue/50">
            <h3 className="text-lg font-bold text-text-primary mb-2">
              How it works:
            </h3>
            <ul className="space-y-2 text-text-secondary text-sm">
              <li>• Enter data and click "Add Block" to create a new block</li>
              <li>• The system will mine the block by finding a valid nonce</li>
              <li>• Each block contains a hash of the previous block, creating a chain</li>
              <li>• Try tampering with a block to see how the chain becomes invalid</li>
              <li>• Higher difficulty means more leading zeros required in the hash</li>
            </ul>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default BlockchainSimulator;

