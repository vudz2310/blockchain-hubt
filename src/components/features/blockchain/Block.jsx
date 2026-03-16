import { useState } from 'react';
import { Copy, AlertCircle, CheckCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { formatHash, formatDate } from '../../../utils/formatters';

const Block = ({ 
  index, 
  timestamp, 
  data, 
  previousHash, 
  hash, 
  nonce, 
  isValid,
  onTamper 
}) => {
  const [showDetails, setShowDetails] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyHash = () => {
    navigator.clipboard.writeText(hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`
      card transition-all duration-300 animate-fade-in
      ${isValid 
        ? 'border-green-500/50 bg-green-900/10' 
        : 'border-red-500/50 bg-red-900/10'
      }
    `}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <h3 className="text-xl font-bold text-text-primary">Block #{index}</h3>
          {isValid ? (
            <div className="flex items-center space-x-1 text-accent-green">
              <CheckCircle size={20} />
              <span className="text-sm font-medium">Valid</span>
            </div>
          ) : (
            <div className="flex items-center space-x-1 text-accent-red">
              <AlertCircle size={20} />
              <span className="text-sm font-medium">Invalid</span>
            </div>
          )}
        </div>
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="text-text-secondary hover:text-text-primary transition-colors"
        >
          {showDetails ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>
      </div>

      {/* Data */}
      <div className="space-y-3 text-sm">
        <div>
          <span className="text-text-secondary font-medium">Data:</span>
          <p className="font-mono mt-1 text-text-primary bg-bg-secondary p-2 rounded break-words">
            {data}
          </p>
        </div>

        <div>
          <span className="text-text-secondary font-medium">Timestamp:</span>
          <p className="text-text-primary mt-1">{formatDate(timestamp)}</p>
        </div>

        {showDetails && (
          <div className="space-y-3 pt-3 border-t border-text-secondary/20 animate-slide-in">
            <div>
              <span className="text-text-secondary font-medium">Previous Hash:</span>
              <div className="flex items-center space-x-2 mt-1">
                <p className="font-mono text-xs break-all text-text-primary bg-bg-secondary p-2 rounded flex-1">
                  {formatHash(previousHash, 8, 8)}
                </p>
              </div>
            </div>

            <div>
              <span className="text-text-secondary font-medium">Nonce:</span>
              <p className="font-mono text-text-primary mt-1 bg-bg-secondary p-2 rounded">
                {nonce}
              </p>
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-text-secondary font-medium">Hash:</span>
            <button 
              onClick={copyHash} 
              className="p-1 hover:bg-bg-secondary rounded transition-colors text-text-secondary hover:text-accent-blue"
              title="Copy hash"
            >
              <Copy size={16} />
            </button>
          </div>
          <p className="font-mono text-xs break-all text-text-primary bg-bg-secondary p-2 rounded">
            {formatHash(hash, 8, 8)}
          </p>
          {copied && (
            <p className="text-xs text-accent-green mt-1">Copied!</p>
          )}
        </div>
      </div>

      {/* Tamper Button (only for non-genesis blocks) */}
      {index > 0 && onTamper && (
        <button
          onClick={() => {
            const newData = prompt('Enter new data to tamper with this block:', data);
            if (newData !== null) {
              onTamper(index, newData);
            }
          }}
          className="mt-4 w-full btn-danger text-sm"
        >
          Tamper Block
        </button>
      )}
    </div>
  );
};

export default Block;

