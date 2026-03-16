import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import UserProfile from '../components/auth/UserProfile';
import TokenShare from '../components/auth/TokenShare';
import Card from '../components/ui/Card';
import { Key, Share2, Info } from 'lucide-react';

const ProfilePage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-text-primary mb-2">
            My Profile
          </h1>
          <p className="text-text-secondary mb-8">
            Manage your account and access token
          </p>

          <UserProfile />

          <Card className="mt-6 bg-accent-blue/10 border-accent-blue/50">
            <div className="flex items-start space-x-3">
              <Info size={20} className="text-accent-blue mt-1" />
              <div>
                <h3 className="font-semibold text-text-primary mb-2 flex items-center">
                  <Key size={18} className="mr-2" />
                  About Access Token
                </h3>
                <p className="text-sm text-text-secondary mb-2">
                  Your access token allows you to authenticate API requests. You can share this token with other applications or devices to access your account.
                </p>
                <div className="space-y-1 text-xs text-text-secondary">
                  <p>• Token is stored in localStorage</p>
                  <p>• Token expires after 7 days</p>
                  <p>• Keep your token secure and don't share it publicly</p>
                  <p>• You can copy the token to use in API requests</p>
                </div>
              </div>
            </div>
          </Card>

          <div className="mt-6">
            <TokenShare />
          </div>

          <Card className="mt-6">
            <h3 className="font-semibold text-text-primary mb-4 flex items-center">
              <Share2 size={18} className="mr-2" />
              API Usage
            </h3>
            <p className="text-sm text-text-secondary mb-4">
              Use this token in API requests by including it in the Authorization header:
            </p>
            <div className="bg-bg-secondary p-4 rounded-lg">
              <code className="text-xs text-text-primary font-mono">
                Authorization: Bearer YOUR_TOKEN_HERE
              </code>
            </div>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ProfilePage;

