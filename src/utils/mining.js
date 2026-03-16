import { calculateHash } from './blockchain';

/**
 * Proof of Work algorithm
 * Find nonce that produces hash with required difficulty
 */
export const proofOfWork = (block, difficulty) => {
  const target = '0'.repeat(difficulty);
  let nonce = 0;
  let hash = '';

  while (true) {
    hash = calculateHash(
      block.index,
      block.timestamp,
      block.data,
      block.previousHash,
      nonce
    );

    if (hash.substring(0, difficulty) === target) {
      break;
    }

    nonce++;
  }

  return { nonce, hash };
};

/**
 * Calculate mining reward based on difficulty and block height
 */
export const calculateReward = (difficulty, blockHeight) => {
  const baseReward = 50;
  const difficultyMultiplier = difficulty * 0.5;
  const halvingFactor = Math.floor(blockHeight / 210000); // Bitcoin-style halving
  
  return (baseReward + difficultyMultiplier) / Math.pow(2, halvingFactor);
};

/**
 * Adjust difficulty based on block times
 * Target: 10 minutes per block (600000ms)
 */
export const adjustDifficulty = (lastBlocks, targetTime = 600000) => {
  if (lastBlocks.length < 2) {
    return 2; // Default difficulty
  }

  const timeTaken = lastBlocks[lastBlocks.length - 1].timestamp - 
                    lastBlocks[lastBlocks.length - 2].timestamp;

  if (timeTaken < targetTime / 2) {
    return Math.min(5, lastBlocks[0].difficulty || 2 + 1);
  } else if (timeTaken > targetTime * 2) {
    return Math.max(1, (lastBlocks[0].difficulty || 2) - 1);
  }

  return lastBlocks[0].difficulty || 2;
};

/**
 * Calculate hash rate (hashes per second)
 */
export const calculateHashRate = (hashes, timeMs) => {
  if (timeMs === 0) return 0;
  return Math.floor((hashes / timeMs) * 1000);
};

/**
 * Estimate time to mine next block
 */
export const estimateMiningTime = (difficulty, hashRate) => {
  if (hashRate === 0) return Infinity;
  
  // Average number of hashes needed = 16^difficulty (simplified)
  const averageHashes = Math.pow(16, difficulty);
  return Math.floor((averageHashes / hashRate) * 1000); // in milliseconds
};

