import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import { Search } from 'lucide-react';

const Explorer = () => {
  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold text-text-primary mb-2">
            Transaction Explorer
          </h1>
          <p className="text-text-secondary mb-8">
            Explore and search blockchain transactions
          </p>

          <Card>
            <div className="flex items-center space-x-4 mb-6">
              <div className="flex-1">
                <Input
                  placeholder="Search by transaction hash, address, or block number..."
                />
              </div>
            </div>
            
            <div className="text-center py-12 text-text-secondary">
              <p>Transaction Explorer - Coming Soon</p>
              <p className="text-sm mt-2">This feature will allow you to search and explore transactions</p>
            </div>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Explorer;

