import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../config/database.js';

dotenv.config();

/**
 * Initialize database - create indexes and collections
 */
const initDatabase = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await connectDB();

    console.log('📊 Creating database indexes...');

    // Get models to ensure they're registered
    const User = (await import('../models/User.js')).default;
    const Block = (await import('../models/Block.js')).default;
    const Transaction = (await import('../models/Transaction.js')).default;
    const Lesson = (await import('../models/Lesson.js')).default;
    const Progress = (await import('../models/Progress.js')).default;

    // Create indexes
    console.log('   - Creating User indexes...');
    await User.collection.createIndex({ email: 1 }, { unique: true });
    await User.collection.createIndex({ username: 1 }, { unique: true });
    await User.collection.createIndex({ 'wallet.address': 1 });

    console.log('   - Creating Block indexes...');
    await Block.collection.createIndex({ index: 1 });
    await Block.collection.createIndex({ hash: 1 }, { unique: true });
    await Block.collection.createIndex({ minedBy: 1 });
    await Block.collection.createIndex({ timestamp: -1 });

    console.log('   - Creating Transaction indexes...');
    await Transaction.collection.createIndex({ txId: 1 }, { unique: true });
    await Transaction.collection.createIndex({ from: 1 });
    await Transaction.collection.createIndex({ to: 1 });
    await Transaction.collection.createIndex({ status: 1 });
    await Transaction.collection.createIndex({ timestamp: -1 });

    console.log('   - Creating Lesson indexes...');
    await Lesson.collection.createIndex({ order: 1 });
    await Lesson.collection.createIndex({ difficulty: 1 });

    console.log('   - Creating Progress indexes...');
    await Progress.collection.createIndex({ userId: 1, lessonId: 1 }, { unique: true });

    console.log('\n✅ Database initialization completed!');
    console.log('📝 All indexes created successfully.');

    // Show database stats
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    
    console.log('\n📊 Database Collections:');
    for (const collection of collections) {
      const count = await db.collection(collection.name).countDocuments();
      console.log(`   - ${collection.name}: ${count} documents`);
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    process.exit(1);
  }
};

initDatabase();

