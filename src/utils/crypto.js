import CryptoJS from 'crypto-js';

/**
 * Generate a key pair (public/private key)
 * In a real implementation, this would use proper cryptographic libraries
 * This is a simplified version for educational purposes
 */
export const generateKeyPair = () => {
  const privateKey = CryptoJS.lib.WordArray.random(32).toString();
  const publicKey = CryptoJS.SHA256(privateKey).toString();
  const address = generateAddress(publicKey);

  return {
    privateKey,
    publicKey,
    address
  };
};

/**
 * Generate wallet address from public key
 */
export const generateAddress = (publicKey) => {
  const hash = CryptoJS.SHA256(publicKey).toString();
  return '0x' + hash.substring(0, 40);
};

/**
 * Sign a transaction with private key
 */
export const signTransaction = (transaction, privateKey) => {
  const transactionString = JSON.stringify(transaction);
  const signature = CryptoJS.HmacSHA256(transactionString, privateKey).toString();
  return signature;
};

/**
 * Verify transaction signature
 */
export const verifySignature = (transaction, signature, publicKey) => {
  // In a real implementation, we would derive the public key from signature
  // This is simplified for educational purposes
  const transactionString = JSON.stringify(transaction);
  const expectedSignature = CryptoJS.HmacSHA256(transactionString, publicKey).toString();
  return signature === expectedSignature;
};

/**
 * Create a transaction object
 */
export const createTransaction = (from, to, amount, privateKey) => {
  const transaction = {
    from,
    to,
    amount,
    timestamp: Date.now(),
    id: CryptoJS.lib.WordArray.random(16).toString()
  };

  const signature = signTransaction(transaction, privateKey);

  return {
    ...transaction,
    signature
  };
};

