export const lessons = [
  {
    id: 1,
    title: 'What is Blockchain?',
    description: 'Learn the fundamentals of blockchain technology',
    difficulty: 'beginner',
    duration: '10 min',
    content: `
# What is Blockchain?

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
4. Valid blocks are added to the chain
    `,
    quiz: [
      {
        question: 'What is a blockchain?',
        options: [
          'A type of cryptocurrency',
          'A distributed ledger technology',
          'A mining algorithm',
          'A wallet application'
        ],
        correct: 1
      },
      {
        question: 'What makes blockchain secure?',
        options: [
          'Centralized control',
          'Cryptographic hashing',
          'Large file sizes',
          'Internet connection'
        ],
        correct: 1
      }
    ]
  },
  {
    id: 2,
    title: 'How Blocks Work',
    description: 'Understand how blocks are created and linked',
    difficulty: 'beginner',
    duration: '15 min',
    content: `
# How Blocks Work

A block is a container that holds transaction data and links to the previous block in the chain.

## Block Structure

- **Index**: Position in the chain
- **Timestamp**: When the block was created
- **Data**: Transaction information
- **Previous Hash**: Hash of the previous block
- **Hash**: Current block's hash
- **Nonce**: Number used in mining

## Block Linking

Each block contains the hash of the previous block, creating an unbreakable chain.
    `,
    quiz: [
      {
        question: 'What links blocks together?',
        options: [
          'Index numbers',
          'Previous hash',
          'Timestamps',
          'Data content'
        ],
        correct: 1
      }
    ]
  },
  {
    id: 3,
    title: 'Cryptography Basics',
    description: 'Learn about hashing, encryption, and digital signatures',
    difficulty: 'intermediate',
    duration: '20 min',
    content: `
# Cryptography Basics

Cryptography is essential for blockchain security.

## Hashing

A hash function converts input data into a fixed-size string of characters.

## Digital Signatures

Digital signatures prove ownership and authenticity of transactions.
    `,
    quiz: []
  },
  {
    id: 4,
    title: 'Mining and Consensus',
    description: 'Explore proof-of-work and other consensus mechanisms',
    difficulty: 'intermediate',
    duration: '25 min',
    content: `
# Mining and Consensus

Consensus mechanisms ensure all network participants agree on the state of the blockchain.

## Proof of Work

Miners compete to solve cryptographic puzzles to validate blocks.

## Other Mechanisms

- Proof of Stake
- Delegated Proof of Stake
- Proof of Authority
    `,
    quiz: []
  }
];

export const getLessonById = (id) => {
  return lessons.find(lesson => lesson.id === parseInt(id));
};

export const getNextLesson = (currentId) => {
  const currentIndex = lessons.findIndex(l => l.id === parseInt(currentId));
  if (currentIndex < lessons.length - 1) {
    return lessons[currentIndex + 1];
  }
  return null;
};

export const getPreviousLesson = (currentId) => {
  const currentIndex = lessons.findIndex(l => l.id === parseInt(currentId));
  if (currentIndex > 0) {
    return lessons[currentIndex - 1];
  }
  return null;
};

