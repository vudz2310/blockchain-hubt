import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../ui/ThemeToggle';
import LanguageSwitcher from '../ui/LanguageSwitcher';
import { 
  Home, 
  Link2, 
  Wallet, 
  Wrench, 
  Search, 
  BookOpen, 
  TrendingUp,
  User,
  LogIn,
  Trophy,
  Activity
} from 'lucide-react';

const Navbar = () => {
  const location = useLocation();
  const { isAuthenticated, user, logout } = useAuth();

  const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/simulator', label: 'Simulator', icon: Link2 },
    { path: '/wallet', label: 'Wallet', icon: Wallet },
    { path: '/mining', label: 'Mining', icon: Wrench },
    { path: '/explorer', label: 'Explorer', icon: Search },
    { path: '/learn', label: 'Learn', icon: BookOpen },
    { path: '/tracker', label: 'Tracker', icon: TrendingUp },
    { path: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { path: '/network', label: 'Network', icon: Activity },
  ];

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="bg-bg-secondary border-b border-text-secondary/20 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-accent-blue to-accent-green rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">C</span>
            </div>
            <span className="text-xl font-bold text-text-primary">
              CryptoLearn Hub
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`
                    flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-300
                    ${isActive(item.path)
                      ? 'bg-accent-blue text-white'
                      : 'text-text-secondary hover:text-text-primary hover:bg-bg-card'
                    }
                  `}
                >
                  <Icon size={18} />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Auth Section */}
          <div className="flex items-center space-x-2">
            <LanguageSwitcher />
            <ThemeToggle />
            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  className="flex items-center space-x-2 px-4 py-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-card transition-all"
                >
                  <User size={18} />
                  <span className="font-medium hidden sm:inline">{user?.username}</span>
                </Link>
                <button
                  onClick={logout}
                  className="px-4 py-2 rounded-lg text-text-secondary hover:text-accent-red hover:bg-bg-card transition-all flex items-center space-x-2"
                >
                  <LogIn size={18} />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-accent-blue hover:bg-accent-blue/80 text-white transition-all"
              >
                <LogIn size={18} />
                <span className="font-medium">Login</span>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden text-text-primary">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

