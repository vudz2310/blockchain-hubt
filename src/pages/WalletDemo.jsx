import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import useWallet from '../hooks/useWallet';
import { Wallet, Copy, Download, Send, ArrowUp, ArrowDown } from 'lucide-react';
import { useState } from 'react';
import { formatCurrency, formatDate } from '../utils/formatters';

const WalletDemo = () => {
  const { wallet, balance, transactions, generateWallet, sendTransaction, clearWallet } = useWallet();
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [error, setError] = useState('');

  const handleGenerate = () => {
    generateWallet();
    setError('');
  };

  const handleSend = () => {
    setError('');
    try {
      sendTransaction(recipient, parseFloat(amount), privateKey);
      setRecipient('');
      setAmount('');
      setPrivateKey('');
    } catch (err) {
      setError(err.message);
    }
  };

  const copyAddress = () => {
    if (wallet) {
      navigator.clipboard.writeText(wallet.address);
    }
  };

  const downloadKeys = () => {
    if (!wallet) return;
    
    const content = `Wallet Keys\n\n` +
      `Address: ${wallet.address}\n` +
      `Public Key: ${wallet.publicKey}\n` +
      `Private Key: ${wallet.privateKey}\n\n` +
      `⚠️ WARNING: Keep your private key secure! Never share it with anyone.`;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wallet-keys.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-text-primary mb-2">
            Crypto Wallet Demo
          </h1>
          <p className="text-text-secondary mb-8">
            Generate a wallet, view your balance, and send transactions
          </p>

          {!wallet ? (
            <Card className="text-center py-12">
              <Wallet size={64} className="mx-auto mb-4 text-accent-blue" />
              <h2 className="text-2xl font-bold text-text-primary mb-4">
                No Wallet Generated
              </h2>
              <p className="text-text-secondary mb-6">
                Click the button below to generate a new cryptocurrency wallet
              </p>
              <Button variant="primary" onClick={handleGenerate}>
                Generate New Wallet
              </Button>
            </Card>
          ) : (
            <>
              {/* Wallet Card */}
              <Card className="mb-6 bg-gradient-to-br from-accent-blue/10 to-accent-green/10 border-accent-blue/50">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-accent-blue rounded-lg flex items-center justify-center">
                      <Wallet size={24} className="text-white" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-text-primary">My Wallet</h2>
                      <p className="text-sm text-text-secondary">Balance</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-text-primary">
                      {formatCurrency(balance, 'USD')}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-text-secondary">Address</label>
                    <div className="flex items-center space-x-2 mt-1">
                      <p className="font-mono text-sm text-text-primary bg-bg-secondary p-2 rounded flex-1 break-all">
                        {wallet.address}
                      </p>
                      <button
                        onClick={copyAddress}
                        className="p-2 hover:bg-bg-card rounded transition-colors"
                        title="Copy address"
                      >
                        <Copy size={18} className="text-text-secondary" />
                      </button>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <Button variant="secondary" onClick={downloadKeys} className="flex-1">
                      <Download size={18} className="mr-2" />
                      Download Keys
                    </Button>
                    <Button variant="danger" onClick={clearWallet} className="flex-1">
                      Clear Wallet
                    </Button>
                  </div>
                </div>
              </Card>

              {/* Send Transaction Form */}
              <Card className="mb-6">
                <h2 className="text-2xl font-bold text-text-primary mb-4 flex items-center">
                  <Send size={24} className="mr-2" />
                  Send Transaction
                </h2>
                <div className="space-y-4">
                  <Input
                    label="Recipient Address"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    placeholder="0x..."
                  />
                  <Input
                    label="Amount"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    max={balance}
                  />
                  <Input
                    label="Private Key (to sign transaction)"
                    type="password"
                    value={privateKey}
                    onChange={(e) => setPrivateKey(e.target.value)}
                    placeholder="Enter your private key"
                  />
                  {error && (
                    <p className="text-sm text-accent-red">{error}</p>
                  )}
                  <Button
                    variant="primary"
                    onClick={handleSend}
                    disabled={!recipient || !amount || !privateKey || parseFloat(amount) > balance}
                    className="w-full"
                  >
                    Send Transaction
                  </Button>
                </div>
              </Card>

              {/* Transaction History */}
              <Card>
                <h2 className="text-2xl font-bold text-text-primary mb-4">
                  Transaction History
                </h2>
                {transactions.length === 0 ? (
                  <p className="text-text-secondary text-center py-8">
                    No transactions yet
                  </p>
                ) : (
                  <div className="space-y-3">
                    {transactions.map((tx) => (
                      <div
                        key={tx.id}
                        className="bg-bg-secondary p-4 rounded-lg border border-text-secondary/20"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            {tx.type === 'sent' ? (
                              <ArrowUp size={20} className="text-accent-red" />
                            ) : (
                              <ArrowDown size={20} className="text-accent-green" />
                            )}
                            <div>
                              <p className="text-text-primary font-medium">
                                {tx.type === 'sent' ? 'Sent' : 'Received'}
                              </p>
                              <p className="text-sm text-text-secondary">
                                {formatDate(tx.timestamp)}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className={`font-bold ${
                              tx.type === 'sent' ? 'text-accent-red' : 'text-accent-green'
                            }`}>
                              {tx.type === 'sent' ? '-' : '+'}
                              {formatCurrency(tx.amount, 'USD')}
                            </p>
                            <p className="text-xs text-text-secondary font-mono">
                              {tx.to.substring(0, 8)}...
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default WalletDemo;

