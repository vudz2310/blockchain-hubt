import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import Home from './pages/Home';
import BlockchainSimulator from './pages/BlockchainSimulator';
import WalletDemo from './pages/WalletDemo';
import WalletPage from './pages/WalletPage';
import MiningGame from './pages/MiningGame';
import Explorer from './pages/Explorer';
import Learning from './pages/Learning';
import PriceTracker from './pages/PriceTracker';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import LeaderboardPage from './pages/LeaderboardPage';
import NetworkStatus from './pages/NetworkStatus';
import SettingsPage from './pages/SettingsPage';
import ProtectedRoute from './components/auth/ProtectedRoute';
import './styles/global.css';
import './styles/variables.css';
import './styles/animations.css';

function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <AuthProvider>
          <Router>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/profile" element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            } />
            <Route path="/simulator" element={<BlockchainSimulator />} />
            <Route path="/wallet" element={<WalletPage />} />
            <Route path="/wallet-demo" element={<WalletDemo />} />
            <Route path="/mining" element={<MiningGame />} />
            <Route path="/explorer" element={<Explorer />} />
            <Route path="/learn" element={<Learning />} />
            <Route path="/tracker" element={<PriceTracker />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/network" element={<NetworkStatus />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
    </LanguageProvider>
  );
}

export default App;

