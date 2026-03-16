import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { 
  Link2, 
  Wallet, 
  Wrench, 
  Search, 
  BookOpen, 
  TrendingUp,
  ArrowRight 
} from 'lucide-react';

const Home = () => {
  const features = [
    {
      icon: Link2,
      title: 'Blockchain Simulator',
      description: 'Create and visualize blockchain blocks. Learn how blocks are linked together.',
      path: '/simulator',
      color: 'from-accent-blue to-accent-green'
    },
    {
      icon: Wallet,
      title: 'Crypto Wallet',
      description: 'Generate wallets, create transactions, and understand how crypto wallets work.',
      path: '/wallet',
      color: 'from-accent-green to-accent-blue'
    },
    {
      icon: Wrench,
      title: 'Mining Game',
      description: 'Experience proof-of-work mining. Adjust difficulty and earn rewards.',
      path: '/mining',
      color: 'from-accent-gold to-accent-red'
    },
    {
      icon: Search,
      title: 'Transaction Explorer',
      description: 'Explore transaction history and visualize the flow of cryptocurrency.',
      path: '/explorer',
      color: 'from-accent-blue to-accent-gold'
    },
    {
      icon: BookOpen,
      title: 'Learning Path',
      description: 'Structured lessons and quizzes to master blockchain concepts.',
      path: '/learn',
      color: 'from-accent-green to-accent-blue'
    },
    {
      icon: TrendingUp,
      title: 'Price Tracker',
      description: 'Track real-time cryptocurrency prices and market trends.',
      path: '/tracker',
      color: 'from-accent-red to-accent-gold'
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-text-primary mb-4">
            Learn Blockchain & Cryptocurrency
          </h1>
          <p className="text-xl text-text-secondary mb-8 max-w-2xl mx-auto">
            Interactive platform to understand blockchain technology through hands-on simulations and games
          </p>
          <div className="flex justify-center space-x-4">
            <Link to="/simulator">
              <Button variant="primary" className="text-lg px-8 py-3">
                Get Started
              </Button>
            </Link>
            <Link to="/learn">
              <Button variant="secondary" className="text-lg px-8 py-3">
                Start Learning
              </Button>
            </Link>
          </div>
        </section>

        {/* Features Grid */}
        <section className="container mx-auto px-4 py-12">
          <h2 className="text-3xl font-bold text-text-primary text-center mb-12">
            Explore Our Modules
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Link key={index} to={feature.path}>
                  <Card className="hover:scale-105 transition-transform duration-300 cursor-pointer h-full">
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4`}>
                      <Icon size={24} className="text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-text-primary mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-text-secondary mb-4">
                      {feature.description}
                    </p>
                    <div className="flex items-center text-accent-blue font-medium">
                      <span>Explore</span>
                      <ArrowRight size={18} className="ml-2" />
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        {/* About Section */}
        <section className="container mx-auto px-4 py-12">
          <Card className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-text-primary mb-4">
              About CryptoLearn Hub
            </h2>
            <p className="text-text-secondary mb-4">
              CryptoLearn Hub is an educational platform designed to make blockchain and 
              cryptocurrency concepts accessible to everyone. Through interactive simulations, 
              games, and structured learning paths, you'll gain hands-on experience with:
            </p>
            <ul className="list-disc list-inside space-y-2 text-text-secondary ml-4">
              <li>How blockchain technology works</li>
              <li>Cryptocurrency wallets and transactions</li>
              <li>Proof-of-work mining</li>
              <li>Transaction validation and security</li>
              <li>Market trends and price tracking</li>
            </ul>
          </Card>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Home;

