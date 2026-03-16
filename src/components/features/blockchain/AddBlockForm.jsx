import { useState } from 'react';
import Button from '../../ui/Button';
import Input from '../../ui/Input';
import { Plus } from 'lucide-react';

const AddBlockForm = ({ onAddBlock, isMining, disabled }) => {
  const [data, setData] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!data.trim()) {
      setError('Block data cannot be empty');
      return;
    }

    try {
      await onAddBlock(data);
      setData('');
    } catch (err) {
      setError(err.message || 'Failed to add block');
    }
  };

  return (
    <div className="card">
      <h2 className="text-2xl font-bold text-text-primary mb-4 flex items-center space-x-2">
        <Plus size={24} />
        <span>Add New Block</span>
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">
            Block Data
          </label>
          <textarea
            value={data}
            onChange={(e) => {
              setData(e.target.value);
              setError('');
            }}
            placeholder="Enter transaction data (e.g., 'Alice sends 10 BTC to Bob')"
            className="w-full bg-bg-secondary border border-text-secondary/30 rounded-lg px-4 py-3 text-text-primary placeholder-text-secondary focus:outline-none focus:border-accent-blue transition-all min-h-[100px] resize-y"
            disabled={isMining || disabled}
          />
          {error && (
            <p className="mt-1 text-sm text-accent-red">{error}</p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          disabled={isMining || disabled || !data.trim()}
          className="w-full"
        >
          {isMining ? 'Mining Block...' : 'Add Block'}
        </Button>
      </form>
    </div>
  );
};

export default AddBlockForm;

