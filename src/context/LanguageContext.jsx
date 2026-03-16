import { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext(null);

const translations = {
  vi: {
    // Common
    home: 'Trang Chủ',
    login: 'Đăng Nhập',
    logout: 'Đăng Xuất',
    register: 'Đăng Ký',
    profile: 'Hồ Sơ',
    settings: 'Cài Đặt',
    language: 'Ngôn Ngữ',
    loading: 'Đang tải...',
    error: 'Lỗi',
    success: 'Thành công',
    cancel: 'Hủy',
    save: 'Lưu',
    delete: 'Xóa',
    edit: 'Chỉnh sửa',
    search: 'Tìm kiếm',
    filter: 'Lọc',
    refresh: 'Làm mới',
    
    // Navigation
    simulator: 'Mô Phỏng Blockchain',
    wallet: 'Ví Crypto',
    mining: 'Đào Coin',
    explorer: 'Khám Phá Giao Dịch',
    learn: 'Học Tập',
    tracker: 'Theo Dõi Giá',
    leaderboard: 'Bảng Xếp Hạng',
    network: 'Trạng Thái Mạng',
    
    // Home page
    homeTitle: 'Học Blockchain & Cryptocurrency một cách Tương Tác',
    homeSubtitle: 'Nền tảng giáo dục kết hợp lý thuyết và thực hành thông qua các mô phỏng tương tác',
    getStarted: 'Bắt Đầu',
    features: 'Tính Năng',
    
    // Wallet
    myWallet: 'Ví Của Tôi',
    walletAddress: 'Địa Chỉ Ví (Công Khai)',
    privateKey: 'Private Key (Giữ Bí Mật! 🔐)',
    balance: 'Số Dư',
    sendCoins: 'Gửi Coins',
    recipientAddress: 'Địa Chỉ Người Nhận',
    amount: 'Số Lượng',
    yourPrivateKey: 'Private Key của bạn (để ký giao dịch)',
    transactionFee: 'Phí Giao Dịch',
    send: 'Gửi',
    transactionHistory: 'Lịch Sử Giao Dịch',
    noTransactions: 'Chưa có giao dịch nào',
    sent: 'Đã gửi',
    received: 'Đã nhận',
    show: 'Hiển thị',
    hide: 'Ẩn',
    copy: 'Sao chép',
    addressCopied: 'Đã sao chép địa chỉ!',
    privateKeyCopied: 'Đã sao chép Private Key! Giữ an toàn!',
    
    // Mining
    miningGame: 'Trò Chơi Đào Coin',
    difficulty: 'Độ Khó',
    startMining: 'Bắt Đầu Đào',
    stopMining: 'Dừng Đào',
    mining: 'Đang Đào...',
    blocksMined: 'Số Block Đã Đào',
    coinsEarned: 'Coins Kiếm Được',
    hashRate: 'Tốc Độ Hash',
    
    // Learning
    learningPath: 'Lộ Trình Học Tập',
    lessons: 'Bài Học',
    completed: 'Đã Hoàn Thành',
    locked: 'Đã Khóa',
    duration: 'Thời Lượng',
    beginner: 'Cơ Bản',
    intermediate: 'Trung Cấp',
    advanced: 'Nâng Cao',
    
    // Explorer
    transactionExplorer: 'Khám Phá Giao Dịch',
    searchPlaceholder: 'Tìm kiếm theo hash, địa chỉ, hoặc số block...',
    comingSoon: 'Sắp Ra Mắt',
    
    // Price Tracker
    priceTracker: 'Theo Dõi Giá',
    realTimePrices: 'Giá Cryptocurrency theo thời gian thực',
    marketCap: 'Vốn Hóa',
    
    // Leaderboard
    topMiners: 'Thợ Đào Hàng Đầu',
    topXP: 'XP Cao Nhất',
    topCoins: 'Coins Nhiều Nhất',
    rank: 'Hạng',
    username: 'Tên Người Dùng',
    
    // Profile
    myProfile: 'Hồ Sơ Của Tôi',
    email: 'Email',
    level: 'Cấp Độ',
    experience: 'Kinh Nghiệm',
    achievements: 'Thành Tựu',
    
    // Auth
    signIn: 'Đăng Nhập',
    signUp: 'Đăng Ký',
    password: 'Mật Khẩu',
    confirmPassword: 'Xác Nhận Mật Khẩu',
    forgotPassword: 'Quên Mật Khẩu?',
    dontHaveAccount: 'Chưa có tài khoản?',
    alreadyHaveAccount: 'Đã có tài khoản?',
    
    // Network Status
    networkStatus: 'Trạng Thái Mạng',
    totalBlocks: 'Tổng Số Blocks',
    totalTransactions: 'Tổng Số Giao Dịch',
    chainValidity: 'Trạng Thái Blockchain',
    averageBlockTime: 'Thời Gian Block Trung Bình',
    
    // Errors
    walletNotFound: 'Không Tìm Thấy Ví',
    loginRequired: 'Yêu Cầu Đăng Nhập',
    insufficientBalance: 'Số dư không đủ',
    transferFailed: 'Chuyển tiền thất bại',
    transferSuccess: 'Chuyển tiền thành công!',
  },
  
  en: {
    // Common
    home: 'Home',
    login: 'Login',
    logout: 'Logout',
    register: 'Register',
    profile: 'Profile',
    settings: 'Settings',
    language: 'Language',
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    cancel: 'Cancel',
    save: 'Save',
    delete: 'Delete',
    edit: 'Edit',
    search: 'Search',
    filter: 'Filter',
    refresh: 'Refresh',
    
    // Navigation
    simulator: 'Blockchain Simulator',
    wallet: 'Crypto Wallet',
    mining: 'Mining Game',
    explorer: 'Transaction Explorer',
    learn: 'Learning Path',
    tracker: 'Price Tracker',
    leaderboard: 'Leaderboard',
    network: 'Network Status',
    
    // Home page
    homeTitle: 'Learn Blockchain & Cryptocurrency Interactively',
    homeSubtitle: 'Educational platform combining theory and practice through interactive simulations',
    getStarted: 'Get Started',
    features: 'Features',
    
    // Wallet
    myWallet: 'My Wallet',
    walletAddress: 'Wallet Address (Public)',
    privateKey: 'Private Key (Keep Secret! 🔐)',
    balance: 'Balance',
    sendCoins: 'Send Coins',
    recipientAddress: 'Recipient Address',
    amount: 'Amount',
    yourPrivateKey: 'Your Private Key (to sign transaction)',
    transactionFee: 'Transaction Fee',
    send: 'Send',
    transactionHistory: 'Transaction History',
    noTransactions: 'No transactions yet',
    sent: 'Sent',
    received: 'Received',
    show: 'Show',
    hide: 'Hide',
    copy: 'Copy',
    addressCopied: 'Address copied to clipboard!',
    privateKeyCopied: 'Private key copied! Keep it safe!',
    
    // Mining
    miningGame: 'Mining Game',
    difficulty: 'Difficulty',
    startMining: 'Start Mining',
    stopMining: 'Stop Mining',
    mining: 'Mining...',
    blocksMined: 'Blocks Mined',
    coinsEarned: 'Coins Earned',
    hashRate: 'Hash Rate',
    
    // Learning
    learningPath: 'Learning Path',
    lessons: 'Lessons',
    completed: 'Completed',
    locked: 'Locked',
    duration: 'Duration',
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
    
    // Explorer
    transactionExplorer: 'Transaction Explorer',
    searchPlaceholder: 'Search by transaction hash, address, or block number...',
    comingSoon: 'Coming Soon',
    
    // Price Tracker
    priceTracker: 'Price Tracker',
    realTimePrices: 'Real-time cryptocurrency prices and market data',
    marketCap: 'Market Cap',
    
    // Leaderboard
    topMiners: 'Top Miners',
    topXP: 'Top XP',
    topCoins: 'Top Coins',
    rank: 'Rank',
    username: 'Username',
    
    // Profile
    myProfile: 'My Profile',
    email: 'Email',
    level: 'Level',
    experience: 'Experience',
    achievements: 'Achievements',
    
    // Auth
    signIn: 'Sign In',
    signUp: 'Sign Up',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    forgotPassword: 'Forgot Password?',
    dontHaveAccount: "Don't have an account?",
    alreadyHaveAccount: 'Already have an account?',
    
    // Network Status
    networkStatus: 'Network Status',
    totalBlocks: 'Total Blocks',
    totalTransactions: 'Total Transactions',
    chainValidity: 'Chain Validity',
    averageBlockTime: 'Average Block Time',
    
    // Errors
    walletNotFound: 'Wallet Not Found',
    loginRequired: 'Login Required',
    insufficientBalance: 'Insufficient balance',
    transferFailed: 'Transfer failed',
    transferSuccess: 'Transfer successful!',
  }
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    // Load from localStorage or default to Vietnamese
    return localStorage.getItem('language') || 'vi';
  });

  useEffect(() => {
    // Save language preference
    localStorage.setItem('language', language);
  }, [language]);

  const t = (key) => {
    return translations[language][key] || key;
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'vi' ? 'en' : 'vi');
  };

  const value = {
    language,
    setLanguage,
    toggleLanguage,
    t
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
};

export default LanguageContext;

