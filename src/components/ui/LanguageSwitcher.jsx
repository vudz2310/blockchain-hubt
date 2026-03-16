import { Languages } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const LanguageSwitcher = ({ variant = 'button' }) => {
  const { language, toggleLanguage } = useLanguage();

  if (variant === 'dropdown') {
    return (
      <div className="relative">
        <button
          onClick={toggleLanguage}
          className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-bg-secondary hover:bg-bg-card transition-colors"
          title="Change Language"
        >
          <Languages size={18} className="text-text-secondary" />
          <span className="text-text-primary font-medium uppercase">
            {language}
          </span>
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={toggleLanguage}
      className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-bg-secondary hover:bg-bg-card transition-colors"
      title={language === 'vi' ? 'Switch to English' : 'Chuyển sang Tiếng Việt'}
    >
      <Languages size={18} className="text-text-secondary" />
      <span className="text-text-primary font-medium">
        {language === 'vi' ? '🇻🇳 VI' : '🇬🇧 EN'}
      </span>
    </button>
  );
};

export default LanguageSwitcher;

