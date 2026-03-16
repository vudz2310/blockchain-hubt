import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import CryptoJS from 'crypto-js';

dotenv.config();

// Helper: Generate wallet for user
const generateWallet = () => {
  const privateKey = CryptoJS.lib.WordArray.random(32).toString();
  const publicKey = CryptoJS.SHA256(privateKey).toString();
  const hash = CryptoJS.SHA256(publicKey).toString();
  const address = '0x' + hash.substring(0, 40);
  
  return {
    address,
    publicKey,
    privateKey,
    balance: 100 // Starting balance
  };
};

const migrateWallets = async () => {
  try {
    console.log('🚀 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    console.log('\n📋 Finding users without wallets...');
    const usersWithoutWallet = await User.find({
      $or: [
        { 'wallet.address': { $exists: false } },
        { 'wallet.address': null },
        { 'wallet.address': '' }
      ]
    });

    console.log(`Found ${usersWithoutWallet.length} users without wallets`);

    if (usersWithoutWallet.length === 0) {
      console.log('✅ All users already have wallets!');
      return;
    }

    console.log('\n💰 Generating wallets...\n');
    
    for (const user of usersWithoutWallet) {
      const wallet = generateWallet();
      user.wallet = wallet;
      await user.save();
      
      console.log(`✅ Added wallet for user: ${user.username} (${user.email})`);
      console.log(`   Address: ${wallet.address}`);
      console.log(`   Balance: ${wallet.balance} coins\n`);
    }

    console.log('✅ Migration completed successfully!');
    console.log(`Total wallets added: ${usersWithoutWallet.length}`);

  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n👋 Database connection closed');
    process.exit(0);
  }
};

migrateWallets();

