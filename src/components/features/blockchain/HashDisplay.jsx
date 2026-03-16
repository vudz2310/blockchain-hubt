import { Copy, CheckCircle, XCircle } from 'lucide-react';
import { useState } from 'react';
import { formatHash } from '../../../utils/formatters';

const HashDisplay = ({ hash, type = 'valid', label = 'Hash' }) => {
  const [copied, setCopied] = useState(false);

  const copyHash = () => {
    navigator.clipboard.writeText(hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!hash) return null;

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          {type === 'valid' ? (
            <CheckCircle size={20} className="text-accent-green" />
          ) : (
            <XCircle size={20} className="text-accent-red" />
          )}
          <span className="text-text-secondary font-medium">{label}:</span>
        </div>
        <button
          onClick={copyHash}
          className="p-1 hover:bg-bg-secondary rounded transition-colors text-text-secondary hover:text-accent-blue"
          title="Copy hash"
        >
          <Copy size={16} />
        </button>
      </div>
      
      <div className="bg-bg-secondary p-3 rounded border border-text-secondary/20">
        <p className="font-mono text-sm break-all text-text-primary">
          {hash}
        </p>
      </div>
      
      {copied && (
        <p className="text-xs text-accent-green mt-2 flex items-center space-x-1">
          <CheckCircle size={12} />
          <span>Copied to clipboard!</span>
        </p>
      )}
    </div>
  );
};

export default HashDisplay;

