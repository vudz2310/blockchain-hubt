import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Card from '../components/ui/Card';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { Settings as SettingsIcon, Languages, Sun, Moon, Globe } from 'lucide-react';

const SettingsPage = () => {
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen flex flex-col bg-bg-primary">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center space-x-3 mb-8">
            <SettingsIcon size={32} className="text-accent-blue" />
            <div>
              <h1 className="text-4xl font-bold text-text-primary">
                {t('settings')}
              </h1>
              <p className="text-text-secondary">
                {language === 'vi' ? 'Tùy chỉnh trải nghiệm của bạn' : 'Customize your experience'}
              </p>
            </div>
          </div>

          {/* Language Settings */}
          <Card className="mb-6">
            <div className="flex items-center space-x-3 mb-4">
              <Languages size={24} className="text-accent-blue" />
              <h2 className="text-2xl font-bold text-text-primary">
                {t('language')}
              </h2>
            </div>
            <p className="text-text-secondary mb-4">
              {language === 'vi' 
                ? 'Chọn ngôn ngữ hiển thị' 
                : 'Choose your display language'}
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={() => setLanguage('vi')}
                className={`
                  p-4 rounded-lg border-2 transition-all flex items-center space-x-3
                  ${language === 'vi'
                    ? 'border-accent-blue bg-accent-blue/10'
                    : 'border-text-secondary/30 hover:border-text-secondary/50'
                  }
                `}
              >
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-red-500 to-yellow-500 flex items-center justify-center text-2xl">
                  🇻🇳
                </div>
                <div className="text-left">
                  <p className="font-bold text-text-primary">Tiếng Việt</p>
                  <p className="text-sm text-text-secondary">Vietnamese</p>
                </div>
                {language === 'vi' && (
                  <div className="ml-auto">
                    <div className="w-6 h-6 rounded-full bg-accent-blue flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                )}
              </button>

              <button
                onClick={() => setLanguage('en')}
                className={`
                  p-4 rounded-lg border-2 transition-all flex items-center space-x-3
                  ${language === 'en'
                    ? 'border-accent-blue bg-accent-blue/10'
                    : 'border-text-secondary/30 hover:border-text-secondary/50'
                  }
                `}
              >
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-700 via-white to-red-600 flex items-center justify-center text-2xl">
                  🇬🇧
                </div>
                <div className="text-left">
                  <p className="font-bold text-text-primary">English</p>
                  <p className="text-sm text-text-secondary">English</p>
                </div>
                {language === 'en' && (
                  <div className="ml-auto">
                    <div className="w-6 h-6 rounded-full bg-accent-blue flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                )}
              </button>
            </div>
          </Card>

          {/* Theme Settings */}
          <Card className="mb-6">
            <div className="flex items-center space-x-3 mb-4">
              <Globe size={24} className="text-accent-green" />
              <h2 className="text-2xl font-bold text-text-primary">
                {language === 'vi' ? 'Giao Diện' : 'Theme'}
              </h2>
            </div>
            <p className="text-text-secondary mb-4">
              {language === 'vi' 
                ? 'Chọn giao diện sáng hoặc tối' 
                : 'Choose light or dark theme'}
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={() => theme === 'dark' && toggleTheme()}
                className={`
                  p-4 rounded-lg border-2 transition-all flex items-center space-x-3
                  ${theme === 'light'
                    ? 'border-accent-green bg-accent-green/10'
                    : 'border-text-secondary/30 hover:border-text-secondary/50'
                  }
                `}
              >
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-yellow-400 to-orange-400 flex items-center justify-center">
                  <Sun size={24} className="text-white" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-text-primary">
                    {language === 'vi' ? 'Sáng' : 'Light'}
                  </p>
                  <p className="text-sm text-text-secondary">
                    {language === 'vi' ? 'Giao diện sáng' : 'Light theme'}
                  </p>
                </div>
                {theme === 'light' && (
                  <div className="ml-auto">
                    <div className="w-6 h-6 rounded-full bg-accent-green flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                )}
              </button>

              <button
                onClick={() => theme === 'light' && toggleTheme()}
                className={`
                  p-4 rounded-lg border-2 transition-all flex items-center space-x-3
                  ${theme === 'dark'
                    ? 'border-accent-green bg-accent-green/10'
                    : 'border-text-secondary/30 hover:border-text-secondary/50'
                  }
                `}
              >
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-700 flex items-center justify-center">
                  <Moon size={24} className="text-white" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-text-primary">
                    {language === 'vi' ? 'Tối' : 'Dark'}
                  </p>
                  <p className="text-sm text-text-secondary">
                    {language === 'vi' ? 'Giao diện tối' : 'Dark theme'}
                  </p>
                </div>
                {theme === 'dark' && (
                  <div className="ml-auto">
                    <div className="w-6 h-6 rounded-full bg-accent-green flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                )}
              </button>
            </div>
          </Card>

          {/* Info Card */}
          <Card className="bg-accent-blue/10 border-accent-blue/50">
            <div className="flex items-start space-x-3">
              <div className="text-2xl">💡</div>
              <div>
                <h3 className="font-bold text-text-primary mb-1">
                  {language === 'vi' ? 'Lưu ý' : 'Note'}
                </h3>
                <p className="text-sm text-text-secondary">
                  {language === 'vi' 
                    ? 'Các cài đặt của bạn sẽ được lưu tự động và áp dụng trên tất cả các trang.'
                    : 'Your settings will be saved automatically and applied across all pages.'}
                </p>
              </div>
            </div>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SettingsPage;

