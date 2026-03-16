import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    default: '🏆'
  },
  category: {
    type: String,
    enum: ['mining', 'learning', 'transaction', 'general'],
    required: true
  },
  requirement: {
    type: {
      type: String,
      enum: ['count', 'threshold', 'milestone'],
      required: true
    },
    value: {
      type: Number,
      required: true
    },
    metric: {
      type: String, // e.g., 'blocksMined', 'lessonsCompleted', 'transactionsSent'
      required: true
    }
  },
  reward: {
    xp: {
      type: Number,
      default: 0
    },
    coins: {
      type: Number,
      default: 0
    }
  },
  rarity: {
    type: String,
    enum: ['common', 'rare', 'epic', 'legendary'],
    default: 'common'
  },
  order: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index for efficient queries
achievementSchema.index({ category: 1 });
// id is already unique in field definition, avoid duplicate index declarations
// achievementSchema.index({ id: 1 });

const Achievement = mongoose.model('Achievement', achievementSchema);

export default Achievement;

