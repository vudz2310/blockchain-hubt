import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { Share2, Key, CheckCircle, AlertCircle, Copy } from 'lucide-react';

const TokenShare = () => {
  const { token, updateUser } = useAuth();
  const [sharedToken, setSharedToken] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const copyToken = () => {
    if (token) {
      navigator.clipboard.writeText(token);
      setCopied(true);
      setMessage('Token copied to clipboard!');
      setTimeout(() => {
        setCopied(false);
        setMessage('');
      }, 2000);
    }
  };

  const useSharedToken = async () => {
    if (!sharedToken.trim()) {
      setMessage('Please enter a token');
      return;
    }

    try {
      // Validate token format (basic check)
      if (sharedToken.split('.').length !== 3) {
        setMessage('Invalid token format');
        return;
      }

      // Save shared token to localStorage
      localStorage.setItem('token', sharedToken);
      
      // Decode token to get user info (basic decode, no verification)
      const payload = JSON.parse(atob(sharedToken.split('.')[1]));
      
      // Update auth context
      setMessage('Token applied successfully! Please refresh the page.');
      
      // Reload to apply new token
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (error) {
      setMessage('Invalid token. Please check and try again.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Share Your Token */}
      <Card>
        <div className="flex items-center space-x-2 mb-4">
          <Share2 size={20} className="text-accent-blue" />
          <h3 className="text-lg font-bold text-text-primary">Share Your Token</h3>
        </div>
        
        {token ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Your Access Token
              </label>
              <div className="flex items-center space-x-2">
                <div className="flex-1 bg-bg-secondary p-3 rounded-lg">
                  <p className="font-mono text-xs text-text-primary break-all">
                    {token}
                  </p>
                </div>
                <button
                  onClick={copyToken}
                  className="p-2 hover:bg-bg-card rounded transition-colors"
                  title="Copy token"
                >
                  {copied ? (
                    <CheckCircle size={20} className="text-accent-green" />
                  ) : (
                    <Copy size={20} className="text-text-secondary" />
                  )}
                </button>
              </div>
            </div>
            
            <div className="bg-accent-blue/10 border border-accent-blue/50 rounded-lg p-3">
              <p className="text-sm text-text-secondary">
                Share this token with others so they can access your account. 
                Be careful - anyone with this token can access your account!
              </p>
            </div>
          </div>
        ) : (
          <p className="text-text-secondary">No token available. Please login first.</p>
        )}
      </Card>

      {/* Use Shared Token */}
      <Card>
        <div className="flex items-center space-x-2 mb-4">
          <Key size={20} className="text-accent-green" />
          <h3 className="text-lg font-bold text-text-primary">Use Shared Token</h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Enter Token from Another User
            </label>
            <Input
              type="text"
              value={sharedToken}
              onChange={(e) => {
                setSharedToken(e.target.value);
                setMessage('');
              }}
              placeholder="Paste token here..."
              className="font-mono text-xs"
            />
          </div>

          {message && (
            <div className={`flex items-center space-x-2 p-3 rounded-lg ${
              message.includes('success') || message.includes('copied')
                ? 'bg-accent-green/10 border border-accent-green/50'
                : 'bg-accent-red/10 border border-accent-red/50'
            }`}>
              {message.includes('success') || message.includes('copied') ? (
                <CheckCircle size={18} className="text-accent-green" />
              ) : (
                <AlertCircle size={18} className="text-accent-red" />
              )}
              <p className={`text-sm ${
                message.includes('success') || message.includes('copied')
                  ? 'text-accent-green'
                  : 'text-accent-red'
              }`}>
                {message}
              </p>
            </div>
          )}

          <Button
            variant="primary"
            onClick={useSharedToken}
            disabled={!sharedToken.trim()}
            className="w-full"
          >
            Apply Token
          </Button>

          <div className="bg-accent-red/10 border border-accent-red/50 rounded-lg p-3">
            <p className="text-xs text-accent-red">
              ⚠️ Warning: Using someone else's token will log you into their account. 
              Make sure you have permission before using a shared token.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default TokenShare;

