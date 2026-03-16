import CryptoJS from 'crypto-js';

/**
 * Calculate SHA-256 hash of a block
 */
export const calculateHash = (index, timestamp, data, previousHash, nonce) => {
  return CryptoJS.SHA256(
    index + timestamp + data + previousHash + nonce
  ).toString();
};

/**
 * Create genesis block (first block in chain)
 */
export const createGenesisBlock = () => {
  const timestamp = Date.now();
  return {
    index: 0,
    timestamp,
    data: 'Genesis Block',
    previousHash: '0',
    nonce: 0,
    hash: calculateHash(0, timestamp, 'Genesis Block', '0', 0)
  };
};

/**
 * Mine a block using Proof of Work
 * @param {Object} block - Block to mine
 * @param {number} difficulty - Number of leading zeros required
 * @param {Function} onProgress - Callback for progress updates
 * @returns {Promise<Object>} Mined block
 */
export const mineBlock = async (block, difficulty, onProgress = null) => {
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

    if (onProgress) {
      onProgress(nonce);
    }

    if (hash.substring(0, difficulty) === target) {
      break;
    }

    nonce++;
  }

  return {
    ...block,
    nonce,
    hash
  };
};

/**
 * Validate a single block
 */
export const isValidBlock = (currentBlock, previousBlock) => {
  // Check if block has all required fields
  if (!currentBlock.index || 
      !currentBlock.timestamp || 
      !currentBlock.data || 
      !currentBlock.previousHash || 
      !currentBlock.hash) {
    return false;
  }

  // Check if index is correct
  if (currentBlock.index !== previousBlock.index + 1) {
    return false;
  }

  // Check if previous hash matches
  if (currentBlock.previousHash !== previousBlock.hash) {
    return false;
  }

  // Check if hash is valid
  const calculatedHash = calculateHash(
    currentBlock.index,
    currentBlock.timestamp,
    currentBlock.data,
    currentBlock.previousHash,
    currentBlock.nonce
  );

  if (calculatedHash !== currentBlock.hash) {
    return false;
  }

  return true;
};

/**
 * Validate entire blockchain
 */
export const isValidChain = (blockchain) => {
  // Validate genesis block
  if (blockchain.length === 0) {
    return false;
  }

  const genesis = blockchain[0];
  const genesisHash = calculateHash(
    genesis.index,
    genesis.timestamp,
    genesis.data,
    genesis.previousHash,
    genesis.nonce
  );

  if (genesis.hash !== genesisHash) {
    return false;
  }

  // Validate each subsequent block
  for (let i = 1; i < blockchain.length; i++) {
    if (!isValidBlock(blockchain[i], blockchain[i - 1])) {
      return false;
    }
  }

  return true;
};

/**
 * Get short hash (first 6 characters)
 */
export const getShortHash = (hash) => {
  return hash ? hash.substring(0, 6) + '...' : '';
};

