import { useState, useEffect } from 'react';
import { Wallet, Copy, Send, RefreshCw, User, ArrowUp, ArrowDown, Eye, EyeOff } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { 
  getMyWallet, 
  transferCoins, 
  getWalletTransactions,
  findUserByAddress,
  getCurrentUser
} from '../services/backendAPI';
import { formatCurrency, formatDate } from '../utils/formatters';
import socketService from '../services/socketService';

const WalletPage = () => {
  const { user, isAuthenticated, updateUser } = useAuth();
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [transferLoading, setTransferLoading] = useState(false);
  
  // Transfer form
  const [toAddress, setToAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [recipientInfo, setRecipientInfo] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPrivateKey, setShowPrivateKey] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      fetchWalletData();
      
      // Listen for real-time transactions
      socketService.onTransactionSent(handleNewTransaction);
      socketService.onTransactionReceived(handleNewTransaction);
    }

    return () => {
      socketService.off('transaction:sent');
      socketService.off('transaction:received');
    };
  }, [isAuthenticated]);

  const fetchWalletData = async () => {
    try {
      setLoading(true);
      
      // If user object doesn't have wallet, fetch fresh data from server
      if (!user?.wallet || !user?.wallet?.address) {
        console.log('⚠️ Wallet data missing in user object, fetching from server...');
        try {
          const response = await getCurrentUser();
          
          if (response.user?.wallet) {
            // Update user in context and localStorage
            updateUser(response.user);
            setWallet(response.user.wallet);
          } else {
            setError('Wallet not found. Please logout and login again.');
            setLoading(false);
            return;
          }
        } catch (err) {
          console.error('Failed to fetch user from server:', err);
          setError('Failed to load wallet. Please logout and login again.');
          setLoading(false);
          return;
        }
      } else {
        setWallet(user.wallet);
      }
      
      const txData = await getWalletTransactions();
      setTransactions(txData.transactions || []);
    } catch (err) {
      console.error('Failed to load wallet:', err);
      setError('Failed to load wallet data.');
    } finally {
      setLoading(false);
    }
  };

  const handleNewTransaction = (data) => {
    console.log('New transaction received:', data);
    fetchWalletData(); // Refresh wallet data
  };

  const handleAddressChange = async (address) => {
    setToAddress(address);
    setRecipientInfo(null);
    
    if (address.length === 42 && address.startsWith('0x')) {
      try {
        const info = await findUserByAddress(address);
        setRecipientInfo(info);
      } catch (err) {
        console.error('Address not found');
      }
    }
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!toAddress || !amount || !privateKey) {
      setError('Please fill in all fields');
      return;
    }

    if (parseFloat(amount) <= 0) {
      setError('Amount must be greater than 0');
      return;
    }

    if (parseFloat(amount) > wallet.balance) {
      setError('Insufficient balance');
      return;
    }

    try {
      setTransferLoading(true);
      const result = await transferCoins(toAddress, parseFloat(amount), privateKey);
      
      setSuccess(`Transfer successful! New balance: ${result.transaction.newBalance} coins`);
      setToAddress('');
      setAmount('');
      setPrivateKey('');
      setRecipientInfo(null);
      
      // Refresh wallet data
      await fetchWalletData();
    } catch (err) {
      setError(err.response?.data?.message || 'Transfer failed');
    } finally {
      setTransferLoading(false);
    }
  };

  const copyAddress = () => {
    if (wallet) {
      navigator.clipboard.writeText(wallet.address);
      setSuccess('Address copied to clipboard!');
      setTimeout(() => setSuccess(''), 2000);
    }
  };

  const copyPrivateKey = () => {
    if (wallet) {
      navigator.clipboard.writeText(wallet.privateKey);
      setSuccess('Private key copied! Keep it safe!');
      setTimeout(() => setSuccess(''), 2000);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-bg-primary">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <Card className="max-w-md mx-4 text-center">
            <Wallet size={64} className="mx-auto mb-4 text-accent-blue" />
            <h2 className="text-2xl font-bold text-text-primary mb-4">
              Login Required
            </h2>
            <p className="text-text-secondary mb-6">
              Please login to access your wallet
            </p>
            <Button variant="primary" onClick={() => window.location.href = '/login'}>
              Go to Login
            </Button>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  if (loading) {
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
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-bold text-text-primary mb-2">
                💰 My Wallet
              </h1>
              <p className="text-text-secondary">
                Manage your crypto wallet and send transactions
              </p>
            </div>
            <Button variant="secondary" onClick={fetchWalletData}>
              <RefreshCw size={18} className="mr-2" />
              Refresh
            </Button>
          </div>

          {/* Error: No Wallet Data */}
          {!wallet && !loading && (
            <Card className="mb-6 bg-red-500/10 border-red-500/50">
              <div className="text-center py-8">
                <div className="text-6xl mb-4">⚠️</div>
                <h2 className="text-2xl font-bold text-text-primary mb-2">
                  Wallet Not Found
                </h2>
                <p className="text-text-secondary mb-6">
                  Your wallet data is missing. This usually happens if you logged in with an old account.
                </p>
                <div className="space-y-3 max-w-md mx-auto text-left bg-bg-secondary p-4 rounded-lg">
                  <p className="text-sm text-text-primary font-medium">📋 Quick Fix:</p>
                  <ol className="text-sm text-text-secondary space-y-2 list-decimal list-inside">
                    <li>Click the <strong>Logout</strong> button</li>
                    <li>Login again with your account</li>
                    <li>Your wallet will be automatically loaded</li>
                  </ol>
                </div>
                <div className="mt-6 space-x-3">
                  <Button variant="primary" onClick={() => window.location.href = '/logout'}>
                    Logout Now
                  </Button>
                  <Button variant="secondary" onClick={fetchWalletData}>
                    Try Refresh Again
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {/* Wallet Balance Card */}
          {wallet && (
            <Card className="mb-6 bg-gradient-to-br from-accent-blue/10 to-accent-green/10 border-accent-blue/50">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-accent-blue rounded-lg flex items-center justify-center">
                  <Wallet size={24} className="text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-text-primary">Your Balance</h2>
                  <p className="text-sm text-text-secondary">{user?.username}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-4xl font-bold text-text-primary">
                  {wallet?.balance?.toFixed(2)} <span className="text-2xl text-text-secondary">coins</span>
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-sm text-text-secondary">Wallet Address (Public)</label>
                <div className="flex items-center space-x-2 mt-1">
                  <p className="font-mono text-sm text-text-primary bg-bg-secondary p-3 rounded flex-1 break-all">
                    {wallet?.address}
                  </p>
                  <button
                    onClick={copyAddress}
                    className="p-3 hover:bg-bg-card rounded transition-colors"
                    title="Copy address"
                  >
                    <Copy size={18} className="text-accent-blue" />
                  </button>
                </div>
              </div>

              <div>
                <label className="text-sm text-text-secondary flex items-center justify-between">
                  <span>Private Key (Keep Secret! 🔐)</span>
                  <button
                    onClick={() => setShowPrivateKey(!showPrivateKey)}
                    className="text-accent-blue hover:text-accent-blue/80 text-xs flex items-center"
                  >
                    {showPrivateKey ? (
                      <>
                        <EyeOff size={14} className="mr-1" />
                        Hide
                      </>
                    ) : (
                      <>
                        <Eye size={14} className="mr-1" />
                        Show
                      </>
                    )}
                  </button>
                </label>
                <div className="flex items-center space-x-2 mt-1">
                  <p className="font-mono text-sm text-text-primary bg-bg-secondary p-3 rounded flex-1 break-all">
                    {showPrivateKey ? wallet?.privateKey : '••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••'}
                  </p>
                  <button
                    onClick={copyPrivateKey}
                    className="p-3 hover:bg-bg-card rounded transition-colors"
                    title="Copy private key"
                  >
                    <Copy size={18} className="text-accent-red" />
                  </button>
                </div>
                {showPrivateKey && (
                  <p className="text-xs text-accent-red mt-2 flex items-center">
                    ⚠️ Never share your private key with anyone! It gives full access to your wallet.
                  </p>
                )}
              </div>
            </div>
          </Card>)}

          {/* Send Transaction Form */}
          <Card className="mb-6">
            <h2 className="text-2xl font-bold text-text-primary mb-4 flex items-center">
              <Send size={24} className="mr-2 text-accent-blue" />
              Send Coins
            </h2>

            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-500">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-green-500">
                {success}
              </div>
            )}

            <form onSubmit={handleTransfer} className="space-y-4">
              <div>
                <Input
                  label="Recipient Address"
                  value={toAddress}
                  onChange={(e) => handleAddressChange(e.target.value)}
                  placeholder="0x..."
                  required
                />
                {recipientInfo && (
                  <div className="mt-2 flex items-center text-sm text-accent-green">
                    <User size={16} className="mr-1" />
                    <span>Sending to: <strong>{recipientInfo.username}</strong></span>
                  </div>
                )}
              </div>

              <Input
                label={`Amount (Available: ${wallet?.balance?.toFixed(2)} coins)`}
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                max={wallet?.balance}
                required
              />

              <Input
                label="Your Private Key (to sign transaction)"
                type="password"
                value={privateKey}
                onChange={(e) => setPrivateKey(e.target.value)}
                placeholder="Enter your private key"
                required
                helperText="⚠️ Never share your private key with anyone!"
              />

              <div className="flex items-center justify-between text-sm">
                <span className="text-text-secondary">Transaction Fee:</span>
                <span className="text-text-primary font-medium">0.001 coins</span>
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full"
                disabled={transferLoading || !toAddress || !amount || !privateKey}
              >
                {transferLoading ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Send size={18} className="mr-2" />
                    Send {amount || '0'} coins
                  </>
                )}
              </Button>
            </form>
          </Card>
          

          {/* Transaction History */}
          {wallet && (
          <Card>
            <h2 className="text-2xl font-bold text-text-primary mb-4">
              📜 Transaction History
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
                    className="bg-bg-secondary p-4 rounded-lg border border-text-secondary/20 hover:bg-bg-card transition-colors"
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
                          <p className="text-xs text-text-secondary">
                            {formatDate(tx.timestamp)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-bold text-lg ${
                          tx.type === 'sent' ? 'text-accent-red' : 'text-accent-green'
                        }`}>
                          {tx.type === 'sent' ? '-' : '+'}
                          {tx.amount.toFixed(2)}
                        </p>
                        <p className="text-xs text-text-secondary">
                          {tx.type === 'sent' ? 'To' : 'From'}: {' '}
                          <span className="font-mono">
                            {(tx.type === 'sent' ? tx.to : tx.from).substring(0, 10)}...
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};


export default WalletPage;

