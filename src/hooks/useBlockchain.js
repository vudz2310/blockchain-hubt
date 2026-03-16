import { useState, useCallback } from 'react';
import { 
  createGenesisBlock, 
  mineBlock, 
  isValidChain, 
  isValidBlock 
} from '../utils/blockchain';

const useBlockchain = (difficulty = 2) => {
  const [blockchain, setBlockchain] = useState([createGenesisBlock()]);
  const [isMining, setIsMining] = useState(false);
  const [miningProgress, setMiningProgress] = useState(0);
  const [currentNonce, setCurrentNonce] = useState(0);

  const addBlock = useCallback(async (data) => {
    if (!data || data.trim() === '') {
      throw new Error('Block data cannot be empty');
    }

    setIsMining(true);
    setMiningProgress(0);
    setCurrentNonce(0);

    const lastBlock = blockchain[blockchain.length - 1];
    const newBlock = {
      index: lastBlock.index + 1,
      timestamp: Date.now(),
      data: data.trim(),
      previousHash: lastBlock.hash,
      nonce: 0,
      hash: ''
    };

    // Update progress callback
    const onProgress = (nonce) => {
      setCurrentNonce(nonce);
      setMiningProgress(nonce % 100); // Progress based on nonce
    };

    try {
      // Mine the block
      const minedBlock = await mineBlock(newBlock, difficulty, onProgress);
      
      setBlockchain(prev => {
        const newChain = [...prev, minedBlock];
        // Validate each block
        newChain.forEach((block, index) => {
          if (index === 0) {
            block.isValid = true; // Genesis block
          } else {
            block.isValid = isValidBlock(block, newChain[index - 1]);
          }
        });
        return newChain;
      });

      setIsMining(false);
      setMiningProgress(0);
      setCurrentNonce(0);

      return minedBlock;
    } catch (error) {
      setIsMining(false);
      setMiningProgress(0);
      setCurrentNonce(0);
      throw error;
    }
  }, [blockchain, difficulty]);

  const tamperBlock = useCallback((blockIndex, newData) => {
    if (blockIndex === 0) {
      alert('Cannot tamper with Genesis Block!');
      return;
    }

    setBlockchain(prev => {
      const newChain = [...prev];
      newChain[blockIndex].data = newData;
      
      // Recalculate hash but don't mine (this will make it invalid)
      const { calculateHash } = require('../utils/blockchain');
      newChain[blockIndex].hash = calculateHash(
        newChain[blockIndex].index,
        newChain[blockIndex].timestamp,
        newData,
        newChain[blockIndex].previousHash,
        newChain[blockIndex].nonce
      );
      
      // Validate all blocks after tampered block
      for (let i = blockIndex; i < newChain.length; i++) {
        if (i === 0) {
          newChain[i].isValid = true;
        } else {
          newChain[i].isValid = isValidBlock(newChain[i], newChain[i - 1]);
        }
      }
      
      return newChain;
    });
  }, []);

  const resetBlockchain = useCallback(() => {
    setBlockchain([createGenesisBlock()]);
  }, []);

  const isChainValid = isValidChain(blockchain);

  return {
    blockchain,
    addBlock,
    tamperBlock,
    resetBlockchain,
    isChainValid,
    isMining,
    miningProgress,
    currentNonce
  };
};

export default useBlockchain;

