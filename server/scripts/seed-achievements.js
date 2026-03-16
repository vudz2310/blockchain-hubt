import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Achievement from '../models/Achievement.js';

dotenv.config();

const achievements = [
  // Mining Achievements
  {
    id: 'first_block',
    name: 'First Block',
    description: 'Mine your first block',
    icon: '⛏️',
    category: 'mining',
    requirement: {
      type: 'count',
      value: 1,
      metric: 'blocksMined'
    },
    reward: {
      xp: 50,
      coins: 10
    },
    rarity: 'common',
    order: 1
  },
  {
    id: 'mining_veteran',
    name: 'Mining Veteran',
    description: 'Mine 10 blocks',
    icon: '⚒️',
    category: 'mining',
    requirement: {
      type: 'count',
      value: 10,
      metric: 'blocksMined'
    },
    reward: {
      xp: 200,
      coins: 50
    },
    rarity: 'rare',
    order: 2
  },
  {
    id: 'mining_master',
    name: 'Mining Master',
    description: 'Mine 50 blocks',
    icon: '💎',
    category: 'mining',
    requirement: {
      type: 'count',
      value: 50,
      metric: 'blocksMined'
    },
    reward: {
      xp: 1000,
      coins: 250
    },
    rarity: 'epic',
    order: 3
  },
  {
    id: 'mining_legend',
    name: 'Mining Legend',
    description: 'Mine 100 blocks',
    icon: '👑',
    category: 'mining',
    requirement: {
      type: 'count',
      value: 100,
      metric: 'blocksMined'
    },
    reward: {
      xp: 5000,
      coins: 1000
    },
    rarity: 'legendary',
    order: 4
  },
  {
    id: 'coin_collector',
    name: 'Coin Collector',
    description: 'Earn 500 coins from mining',
    icon: '🪙',
    category: 'mining',
    requirement: {
      type: 'threshold',
      value: 500,
      metric: 'coinsEarned'
    },
    reward: {
      xp: 300,
      coins: 50
    },
    rarity: 'rare',
    order: 5
  },
  
  // Learning Achievements
  {
    id: 'first_lesson',
    name: 'First Lesson',
    description: 'Complete your first lesson',
    icon: '📖',
    category: 'learning',
    requirement: {
      type: 'count',
      value: 1,
      metric: 'lessonsCompleted'
    },
    reward: {
      xp: 25,
      coins: 5
    },
    rarity: 'common',
    order: 10
  },
  {
    id: 'knowledge_seeker',
    name: 'Knowledge Seeker',
    description: 'Complete all lessons',
    icon: '🎓',
    category: 'learning',
    requirement: {
      type: 'count',
      value: 4,
      metric: 'lessonsCompleted'
    },
    reward: {
      xp: 500,
      coins: 100
    },
    rarity: 'epic',
    order: 11
  },
  {
    id: 'xp_hunter',
    name: 'XP Hunter',
    description: 'Reach 1000 XP',
    icon: '⭐',
    category: 'learning',
    requirement: {
      type: 'threshold',
      value: 1000,
      metric: 'totalXP'
    },
    reward: {
      xp: 100,
      coins: 50
    },
    rarity: 'rare',
    order: 12
  },
  {
    id: 'level_5',
    name: 'Level 5 Achiever',
    description: 'Reach level 5',
    icon: '🌟',
    category: 'learning',
    requirement: {
      type: 'threshold',
      value: 5,
      metric: 'level'
    },
    reward: {
      xp: 250,
      coins: 75
    },
    rarity: 'rare',
    order: 13
  },
  
  // Transaction Achievements
  {
    id: 'first_transaction',
    name: 'First Transaction',
    description: 'Send your first transaction',
    icon: '💸',
    category: 'transaction',
    requirement: {
      type: 'count',
      value: 1,
      metric: 'transactionsSent'
    },
    reward: {
      xp: 30,
      coins: 5
    },
    rarity: 'common',
    order: 20
  },
  
  // General Achievements
  {
    id: 'rich_crypto',
    name: 'Crypto Rich',
    description: 'Have 1000 coins in wallet',
    icon: '💰',
    category: 'general',
    requirement: {
      type: 'threshold',
      value: 1000,
      metric: 'balance'
    },
    reward: {
      xp: 500,
      coins: 0
    },
    rarity: 'epic',
    order: 30
  },
  {
    id: 'crypto_millionaire',
    name: 'Crypto Millionaire',
    description: 'Have 10000 coins in wallet',
    icon: '🤑',
    category: 'general',
    requirement: {
      type: 'threshold',
      value: 10000,
      metric: 'balance'
    },
    reward: {
      xp: 2000,
      coins: 0
    },
    rarity: 'legendary',
    order: 31
  },
  {
    id: 'early_adopter',
    name: 'Early Adopter',
    description: 'Join CryptoLearn Hub',
    icon: '🚀',
    category: 'general',
    requirement: {
      type: 'milestone',
      value: 0,
      metric: 'registered'
    },
    reward: {
      xp: 10,
      coins: 10
    },
    rarity: 'common',
    order: 0
  }
];

const seedAchievements = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cryptolearn-hub');
    console.log('✅ Connected to MongoDB');

    // Clear existing achievements
    await Achievement.deleteMany({});
    console.log('🗑️  Cleared existing achievements');

    // Insert achievements
    const inserted = await Achievement.insertMany(achievements);
    console.log(`✅ Inserted ${inserted.length} achievements`);

    // Display summary
    console.log('\n📊 Achievement Summary:');
    const categories = await Achievement.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    
    categories.forEach(cat => {
      console.log(`   - ${cat._id}: ${cat.count} achievements`);
    });

    console.log('\n🎉 Achievement seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding achievements:', error);
    process.exit(1);
  }
};

seedAchievements();

