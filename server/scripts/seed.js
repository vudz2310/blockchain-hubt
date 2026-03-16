import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../config/database.js';
import User from '../models/User.js';
import Block from '../models/Block.js';
import Lesson from '../models/Lesson.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    // Connect to database
    await connectDB();

    console.log('🌱 Starting database seeding...');

    // Clear existing data (optional - be careful in production!)
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Block.deleteMany({});
    await Lesson.deleteMany({});

    // Seed Users
    console.log('👤 Creating users...');
    const users = await User.insertMany([
      {
        username: 'admin',
        email: 'admin@cryptolearn.com',
        password: 'admin123',
        wallet: {
          address: '0x1234567890123456789012345678901234567890',
          publicKey: 'pubkey_admin',
          privateKey: 'privkey_admin_encrypted',
          balance: 1000
        },
        progress: {
          completedLessons: [],
          totalXP: 0,
          level: 1
        },
        miningStats: {
          totalBlocksMined: 0,
          totalCoinsEarned: 0,
          bestHashRate: 0
        }
      },
      {
        username: 'testuser',
        email: 'test@cryptolearn.com',
        password: 'test123',
        wallet: {
          address: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd',
          publicKey: 'pubkey_test',
          privateKey: 'privkey_test_encrypted',
          balance: 500
        },
        progress: {
          completedLessons: [],
          totalXP: 0,
          level: 1
        },
        miningStats: {
          totalBlocksMined: 0,
          totalCoinsEarned: 0,
          bestHashRate: 0
        }
      }
    ]);
    console.log(`✅ Created ${users.length} users`);

    // Seed Genesis Block
    console.log('🔗 Creating genesis block...');
    const genesisBlock = await Block.create({
      index: 0,
      timestamp: new Date(),
      data: 'Genesis Block - CryptoLearn Hub',
      previousHash: '0',
      hash: '0000000000000000000000000000000000000000000000000000000000000000',
      nonce: 0,
      difficulty: 0,
      isValid: true
    });
    console.log('✅ Created genesis block');

    // Seed Lessons
    console.log('📚 Creating lessons...');
    const lessons = await Lesson.insertMany([
      {
        title: 'What is Blockchain?',
        description: 'Learn the fundamentals of blockchain technology',
        content: `# What is Blockchain?

Blockchain is a distributed ledger technology that maintains a continuously growing list of records, called blocks, which are linked and secured using cryptography.

## Key Concepts

- **Decentralization**: No single authority controls the network
- **Immutability**: Once recorded, data cannot be altered
- **Transparency**: All transactions are visible to network participants
- **Security**: Cryptographic hashing ensures data integrity

## How It Works

1. Transactions are grouped into blocks
2. Each block contains a hash of the previous block
3. Blocks are validated by network participants
4. Valid blocks are added to the chain`,
        difficulty: 'beginner',
        duration: 10,
        order: 1,
        quiz: [
          {
            question: 'What is a blockchain?',
            options: [
              'A type of cryptocurrency',
              'A distributed ledger technology',
              'A mining algorithm',
              'A wallet application'
            ],
            correctAnswer: 1,
            explanation: 'Blockchain is a distributed ledger technology that records transactions across multiple computers.'
          },
          {
            question: 'What makes blockchain secure?',
            options: [
              'Centralized control',
              'Cryptographic hashing',
              'Large file sizes',
              'Internet connection'
            ],
            correctAnswer: 1,
            explanation: 'Cryptographic hashing ensures data integrity and security in blockchain.'
          }
        ],
        xpReward: 10,
        isLocked: false
      },
      {
        title: 'How Blocks Work',
        description: 'Understand how blocks are created and linked',
        difficulty: 'beginner',
        duration: 15,
        order: 2,
        content: `# How Blocks Work

A block is a container that holds transaction data and links to the previous block in the chain.

## Block Structure

- **Index**: Position in the chain
- **Timestamp**: When the block was created
- **Data**: Transaction information
- **Previous Hash**: Hash of the previous block
- **Hash**: Current block's hash
- **Nonce**: Number used in mining

## Block Linking

Each block contains the hash of the previous block, creating an unbreakable chain.`,
        quiz: [
          {
            question: 'What links blocks together?',
            options: [
              'Index numbers',
              'Previous hash',
              'Timestamps',
              'Data content'
            ],
            correctAnswer: 1,
            explanation: 'The previous hash field links each block to the previous one, creating a chain.'
          }
        ],
        xpReward: 15,
        isLocked: false
      },
      {
        title: 'Cryptography Basics',
        description: 'Learn about hashing, encryption, and digital signatures',
        difficulty: 'intermediate',
        duration: 20,
        order: 3,
        content: `# Cryptography Basics

Cryptography is essential for blockchain security.

## Hashing

A hash function converts input data into a fixed-size string of characters. The same input always produces the same hash, but even a small change in input produces a completely different hash.

## Digital Signatures

Digital signatures prove ownership and authenticity of transactions.`,
        quiz: [
          {
            question: 'What is a hash function?',
            options: [
              'A way to encrypt data',
              'A function that converts data to fixed-size string',
              'A type of blockchain',
              'A mining tool'
            ],
            correctAnswer: 1,
            explanation: 'A hash function converts input data into a fixed-size string of characters.'
          }
        ],
        xpReward: 20,
        isLocked: false
      },
      {
        title: 'Mining and Consensus',
        description: 'Explore proof-of-work and other consensus mechanisms',
        difficulty: 'intermediate',
        duration: 25,
        order: 4,
        content: `# Mining and Consensus

Consensus mechanisms ensure all network participants agree on the state of the blockchain.

## Proof of Work

Miners compete to solve cryptographic puzzles to validate blocks. The first miner to solve the puzzle gets to add the block and receives a reward.

## Other Mechanisms

- **Proof of Stake**: Validators are chosen based on the amount of cryptocurrency they hold
- **Delegated Proof of Stake**: Token holders vote for delegates to validate blocks
- **Proof of Authority**: Approved validators validate blocks`,
        quiz: [
          {
            question: 'What is proof-of-work?',
            options: [
              'A way to store data',
              'A consensus mechanism where miners solve puzzles',
              'A type of wallet',
              'A transaction type'
            ],
            correctAnswer: 1,
            explanation: 'Proof-of-work is a consensus mechanism where miners compete to solve cryptographic puzzles.'
          }
        ],
        xpReward: 25,
        isLocked: true,
        prerequisites: []
      }
    ]);
    console.log(`✅ Created ${lessons.length} lessons`);

    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n📝 Sample credentials:');
    console.log('   Admin: admin@cryptolearn.com / admin123');
    console.log('   User:  test@cryptolearn.com / test123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();

