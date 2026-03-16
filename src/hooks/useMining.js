import { useState, useCallback, useRef, useEffect } from 'react';
import { proofOfWork } from '../utils/mining';
import { calculateHash, createGenesisBlock } from '../utils/blockchain';
import { calculateHashRate, calculateReward } from '../utils/mining';

const useMining = () => {
  const [isMining, setIsMining] = useState(false);
  const [hashRate, setHashRate] = useState(0);
  const [minedBlocks, setMinedBlocks] = useState(0);
  const [totalCoins, setTotalCoins] = useState(0);
  const [difficulty, setDifficulty] = useState(2);
  const [currentNonce, setCurrentNonce] = useState(0);
  const [currentHash, setCurrentHash] = useState('');

  const miningIntervalRef = useRef(null);
  const startTimeRef = useRef(null);
  const hashCountRef = useRef(0);

  const startMining = useCallback(() => {
    if (isMining) return;

    setIsMining(true);
    startTimeRef.current = Date.now();
    hashCountRef.current = 0;

    const block = {
      index: minedBlocks + 1,
      timestamp: Date.now(),
      data: `Mined Block #${minedBlocks + 1}`,
      previousHash: '0'.repeat(64),
      nonce: 0,
      hash: ''
    };

    miningIntervalRef.current = setInterval(() => {
      // Simulate mining process
      const nonce = Math.floor(Math.random() * 1000000);
      hashCountRef.current++;
      setCurrentNonce(nonce);

      const hash = calculateHash(
        block.index,
        block.timestamp,
        block.data,
        block.previousHash,
        nonce
      );
      setCurrentHash(hash);

      // Update hash rate
      const elapsed = Date.now() - startTimeRef.current;
      if (elapsed > 0) {
        const rate = calculateHashRate(hashCountRef.current, elapsed);
        setHashRate(rate);
      }

      // Check if we found a valid hash (simplified - 1 in 10000 chance)
      if (nonce % 10000 === 0) {
        const { nonce: foundNonce, hash: foundHash } = proofOfWork(block, difficulty);
        
        setMinedBlocks(prev => {
          const newCount = prev + 1;
          const reward = calculateReward(difficulty, newCount);
          setTotalCoins(prevCoins => prevCoins + reward);
          return newCount;
        });

        // Reset for next block
        block.index++;
        block.timestamp = Date.now();
        block.data = `Mined Block #${block.index}`;
        block.previousHash = foundHash;
        hashCountRef.current = 0;
        startTimeRef.current = Date.now();
      }
    }, 10); // Update every 10ms for smooth animation
  }, [isMining, minedBlocks, difficulty]);

  const stopMining = useCallback(() => {
    if (miningIntervalRef.current) {
      clearInterval(miningIntervalRef.current);
      miningIntervalRef.current = null;
    }
    setIsMining(false);
    setHashRate(0);
    setCurrentNonce(0);
    setCurrentHash('');
  }, []);

  const resetMining = useCallback(() => {
    stopMining();
    setMinedBlocks(0);
    setTotalCoins(0);
    setHashRate(0);
    setCurrentNonce(0);
    setCurrentHash('');
  }, [stopMining]);

  useEffect(() => {
    return () => {
      if (miningIntervalRef.current) {
        clearInterval(miningIntervalRef.current);
      }
    };
  }, []);

  return {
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
  };
};

export default useMining;

