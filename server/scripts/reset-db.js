import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../config/database.js';
import User from '../models/User.js';
import Block from '../models/Block.js';
import Transaction from '../models/Transaction.js';
import Lesson from '../models/Lesson.js';
import Progress from '../models/Progress.js';

dotenv.config();

/**
 * Reset database - WARNING: This will delete all data!
 */
const resetDatabase = async () => {
  try {
    console.log('⚠️  WARNING: This will delete ALL data from the database!');
    console.log('🔌 Connecting to MongoDB...');
    await connectDB();

    // Check if we're in production
    const isProduction = process.env.NODE_ENV === 'production';
    if (isProduction) {
      console.error('❌ Cannot reset database in production environment!');
      process.exit(1);
    }

    console.log('🗑️  Deleting all collections...');
    
    const deleted = {
      users: await User.deleteMany({}),
      blocks: await Block.deleteMany({}),
      transactions: await Transaction.deleteMany({}),
      lessons: await Lesson.deleteMany({}),
      progress: await Progress.deleteMany({})
    };

    console.log('\n📊 Deleted documents:');
    console.log(`   - Users: ${deleted.users.deletedCount}`);
    console.log(`   - Blocks: ${deleted.blocks.deletedCount}`);
    console.log(`   - Transactions: ${deleted.transactions.deletedCount}`);
    console.log(`   - Lessons: ${deleted.lessons.deletedCount}`);
    console.log(`   - Progress: ${deleted.progress.deletedCount}`);

    console.log('\n✅ Database reset completed!');
    console.log('💡 Run "npm run db:seed" to populate with sample data.');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error resetting database:', error);
    process.exit(1);
  }
};

resetDatabase();

