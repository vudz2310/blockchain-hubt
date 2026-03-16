import { useState, useCallback } from 'react';
import { 
  generateKeyPair, 
  createTransaction, 
  verifySignature 
} from '../utils/crypto';

const useWallet = () => {
  const [wallet, setWallet] = useState(null);
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);

  const generateWallet = useCallback(() => {
    const newWallet = generateKeyPair();
    setWallet(newWallet);
    setBalance(100); // Starting balance for demo
    setTransactions([]);
    return newWallet;
  }, []);

  const sendTransaction = useCallback((to, amount, privateKey) => {
    if (!wallet) {
      throw new Error('No wallet generated');
    }

    if (privateKey !== wallet.privateKey) {
      throw new Error('Invalid private key');
    }

    if (amount <= 0) {
      throw new Error('Amount must be greater than 0');
    }

    if (amount > balance) {
      throw new Error('Insufficient balance');
    }

    if (!to || to.trim() === '') {
      throw new Error('Recipient address is required');
    }

    const transaction = createTransaction(
      wallet.address,
      to,
      amount,
      privateKey
    );

    // Verify signature
    const isValid = verifySignature(
      transaction,
      transaction.signature,
      wallet.publicKey
    );

    if (!isValid) {
      throw new Error('Transaction signature is invalid');
    }

    // Update balance and transactions
    setBalance(prev => prev - amount);
    setTransactions(prev => [
      {
        ...transaction,
        type: 'sent',
        status: 'confirmed'
      },
      ...prev
    ]);

    return transaction;
  }, [wallet, balance]);

  const receiveTransaction = useCallback((transaction) => {
    if (!wallet || transaction.to !== wallet.address) {
      return;
    }

    setBalance(prev => prev + transaction.amount);
    setTransactions(prev => [
      {
        ...transaction,
        type: 'received',
        status: 'confirmed'
      },
      ...prev
    ]);
  }, [wallet]);

  const clearWallet = useCallback(() => {
    setWallet(null);
    setBalance(0);
    setTransactions([]);
  }, []);

  return {
    wallet,
    balance,
    transactions,
    generateWallet,
    sendTransaction,
    receiveTransaction,
    clearWallet
  };
};

export default useWallet;

