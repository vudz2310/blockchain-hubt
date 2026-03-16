import Block from './Block';
import { ArrowRight } from 'lucide-react';

const BlockchainChain = ({ blocks, onTamper }) => {
  if (blocks.length === 0) {
    return (
      <div className="text-center py-12 text-text-secondary">
        <p>No blocks in the chain yet. Add your first block!</p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto pb-4">
      <div className="flex space-x-4 min-w-max">
        {blocks.map((block, index) => (
          <div key={block.index} className="flex items-center">
            <div className="w-80 flex-shrink-0">
              <Block
                index={block.index}
                timestamp={block.timestamp}
                data={block.data}
                previousHash={block.previousHash}
                hash={block.hash}
                nonce={block.nonce}
                isValid={block.isValid !== false}
                onTamper={onTamper}
              />
            </div>
            {index < blocks.length - 1 && (
              <div className="flex items-center justify-center w-12">
                <ArrowRight 
                  size={32} 
                  className={`${
                    block.isValid !== false && blocks[index + 1]?.isValid !== false
                      ? 'text-accent-green'
                      : 'text-accent-red'
                  } transition-colors`}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default BlockchainChain;

