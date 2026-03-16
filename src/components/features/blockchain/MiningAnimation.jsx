import { useEffect, useState } from 'react';
import { Wrench, Zap } from 'lucide-react';
import LoadingSpinner from '../../ui/LoadingSpinner';

const MiningAnimation = ({ isMining, currentNonce, progress }) => {
  const [dots, setDots] = useState('');

  useEffect(() => {
    if (!isMining) return;

    const interval = setInterval(() => {
      setDots(prev => {
        if (prev === '...') return '';
        return prev + '.';
      });
    }, 500);

    return () => clearInterval(interval);
  }, [isMining]);

  if (!isMining) {
    return null;
  }

  return (
    <div className="card bg-gradient-to-r from-accent-blue/10 to-accent-green/10 border-accent-blue/50">
      <div className="flex items-center space-x-4">
        <div className="relative">
          <Wrench 
            size={32} 
            className="text-accent-gold animate-spin-slow" 
          />
          <Zap 
            size={16} 
            className="text-accent-blue absolute -top-1 -right-1 animate-pulse-custom" 
          />
        </div>
        
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-text-primary font-semibold">
              Mining Block{dots}
            </span>
          </div>
          
          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="text-text-secondary">Trying nonce:</span>
              <span className="font-mono text-accent-blue font-semibold">
                {currentNonce.toLocaleString()}
              </span>
            </div>
            
            <div className="w-full bg-bg-secondary rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-accent-blue to-accent-green h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.min(progress % 100, 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MiningAnimation;

