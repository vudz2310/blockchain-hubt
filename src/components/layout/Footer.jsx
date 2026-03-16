import { Github, Twitter, Mail } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-bg-secondary border-t border-text-secondary/20 mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* About */}
          <div>
            <h3 className="text-lg font-bold text-text-primary mb-4">
              CryptoLearn Hub
            </h3>
            <p className="text-text-secondary text-sm">
              Educational platform for learning Blockchain and Cryptocurrency 
              through interactive simulations and games.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-bold text-text-primary mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2 text-text-secondary text-sm">
              <li>
                <a href="/simulator" className="hover:text-accent-blue transition-colors">
                  Blockchain Simulator
                </a>
              </li>
              <li>
                <a href="/wallet" className="hover:text-accent-blue transition-colors">
                  Crypto Wallet
                </a>
              </li>
              <li>
                <a href="/mining" className="hover:text-accent-blue transition-colors">
                  Mining Game
                </a>
              </li>
              <li>
                <a href="/learn" className="hover:text-accent-blue transition-colors">
                  Learning Path
                </a>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h3 className="text-lg font-bold text-text-primary mb-4">
              Connect
            </h3>
            <div className="flex space-x-4">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-text-secondary hover:text-accent-blue transition-colors"
              >
                <Github size={24} />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-text-secondary hover:text-accent-blue transition-colors"
              >
                <Twitter size={24} />
              </a>
              <a
                href="mailto:contact@cryptolearnhub.com"
                className="text-text-secondary hover:text-accent-blue transition-colors"
              >
                <Mail size={24} />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-text-secondary/20 mt-8 pt-8 text-center text-text-secondary text-sm">
          <p>&copy; 2024 CryptoLearn Hub. Educational purposes only.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

