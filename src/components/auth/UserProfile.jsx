import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { User, Wallet, LogOut, Copy, CheckCircle } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const UserProfile = () => {
  const { user, logout, token } = useAuth();
  const [copied, setCopied] = useState(false);

  const copyToken = () => {
    navigator.clipboard.writeText(token);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!user) return null;

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-accent-blue rounded-lg flex items-center justify-center">
              <User size={24} className="text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-text-primary">{user.username}</h2>
              <p className="text-sm text-text-secondary">{user.email}</p>
            </div>
          </div>
          <Button variant="danger" onClick={logout} className="flex items-center space-x-2">
            <LogOut size={18} />
            <span>Logout</span>
          </Button>
        </div>

        {user.wallet && (
          <div className="border-t border-text-secondary/20 pt-4">
            <div className="flex items-center space-x-2 mb-3">
              <Wallet size={20} className="text-accent-green" />
              <h3 className="font-semibold text-text-primary">Wallet</h3>
            </div>
            <div className="space-y-2">
              <div>
                <p className="text-sm text-text-secondary">Address</p>
                <p className="font-mono text-sm text-text-primary break-all">
                  {user.wallet.address || 'Not generated'}
                </p>
              </div>
              <div>
                <p className="text-sm text-text-secondary">Balance</p>
                <p className="text-lg font-bold text-accent-green">
                  {formatCurrency(user.wallet.balance || 0, 'USD')}
                </p>
              </div>
            </div>
          </div>
        )}

        {user.progress && (
          <div className="border-t border-text-secondary/20 pt-4 mt-4">
            <h3 className="font-semibold text-text-primary mb-2">Progress</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-text-secondary">Level</p>
                <p className="text-2xl font-bold text-text-primary">{user.progress.level || 1}</p>
              </div>
              <div>
                <p className="text-sm text-text-secondary">Total XP</p>
                <p className="text-2xl font-bold text-accent-gold">{user.progress.totalXP || 0}</p>
              </div>
            </div>
          </div>
        )}

        {token && (
          <div className="border-t border-text-secondary/20 pt-4 mt-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-text-primary">Access Token</h3>
              <button
                onClick={copyToken}
                className="p-1 hover:bg-bg-secondary rounded transition-colors"
                title="Copy token"
              >
                {copied ? (
                  <CheckCircle size={18} className="text-accent-green" />
                ) : (
                  <Copy size={18} className="text-text-secondary" />
                )}
              </button>
            </div>
            <div className="bg-bg-secondary p-2 rounded">
              <p className="font-mono text-xs text-text-primary break-all">
                {token.substring(0, 50)}...
              </p>
            </div>
            <p className="text-xs text-text-secondary mt-2">
              Share this token to access your account from another device
            </p>
          </div>
        )}
      </Card>
    </div>
  );
};

export default UserProfile;

