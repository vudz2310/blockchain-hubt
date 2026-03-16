import mongoose from 'mongoose';

const leaderboardSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  username: {
    type: String,
    required: true
  },
  // Mining stats
  totalBlocksMined: {
    type: Number,
    default: 0,
    index: true
  },
  totalCoinsEarned: {
    type: Number,
    default: 0,
    index: true
  },
  bestHashRate: {
    type: Number,
    default: 0
  },
  // Learning stats
  totalXP: {
    type: Number,
    default: 0,
    index: true
  },
  level: {
    type: Number,
    default: 1,
    index: true
  },
  lessonsCompleted: {
    type: Number,
    default: 0
  },
  // Transaction stats
  totalTransactionsSent: {
    type: Number,
    default: 0
  },
  totalTransactionsReceived: {
    type: Number,
    default: 0
  },
  // Wallet stats
  currentBalance: {
    type: Number,
    default: 0
  },
  // Achievement stats
  achievementsUnlocked: {
    type: Number,
    default: 0,
    index: true
  },
  // Rankings
  miningRank: {
    type: Number,
    default: 0
  },
  xpRank: {
    type: Number,
    default: 0
  },
  wealthRank: {
    type: Number,
    default: 0
  },
  overallScore: {
    type: Number,
    default: 0,
    index: true
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Compound indexes for leaderboard queries
leaderboardSchema.index({ totalBlocksMined: -1, totalCoinsEarned: -1 });
leaderboardSchema.index({ totalXP: -1, level: -1 });
leaderboardSchema.index({ overallScore: -1 });

// Calculate overall score
leaderboardSchema.methods.calculateOverallScore = function() {
  this.overallScore = 
    (this.totalBlocksMined * 10) +
    (this.totalCoinsEarned * 1) +
    (this.totalXP * 2) +
    (this.level * 50) +
    (this.achievementsUnlocked * 25);
  return this.overallScore;
};

// Static method to update leaderboard for a user
leaderboardSchema.statics.updateUserStats = async function(userId) {
  const User = mongoose.model('User');
  const user = await User.findById(userId);
  
  if (!user) return null;

  const leaderboardEntry = await this.findOneAndUpdate(
    { userId: userId },
    {
      username: user.username,
      totalBlocksMined: user.miningStats.totalBlocksMined,
      totalCoinsEarned: user.miningStats.totalCoinsEarned,
      bestHashRate: user.miningStats.bestHashRate,
      totalXP: user.progress.totalXP,
      level: user.progress.level,
      lessonsCompleted: user.progress.completedLessons.length,
      achievementsUnlocked: user.achievements.length,
      currentBalance: user.wallet.balance,
      lastUpdated: new Date()
    },
    { upsert: true, new: true }
  );

  leaderboardEntry.calculateOverallScore();
  await leaderboardEntry.save();

  return leaderboardEntry;
};

// Static method to recalculate all rankings
leaderboardSchema.statics.recalculateRankings = async function() {
  // Mining ranking
  const miningLeaderboard = await this.find().sort({ totalBlocksMined: -1, totalCoinsEarned: -1 });
  for (let i = 0; i < miningLeaderboard.length; i++) {
    miningLeaderboard[i].miningRank = i + 1;
    await miningLeaderboard[i].save();
  }

  // XP ranking
  const xpLeaderboard = await this.find().sort({ totalXP: -1, level: -1 });
  for (let i = 0; i < xpLeaderboard.length; i++) {
    xpLeaderboard[i].xpRank = i + 1;
    await xpLeaderboard[i].save();
  }

  // Wealth ranking
  const wealthLeaderboard = await this.find().sort({ currentBalance: -1 });
  for (let i = 0; i < wealthLeaderboard.length; i++) {
    wealthLeaderboard[i].wealthRank = i + 1;
    await wealthLeaderboard[i].save();
  }
};

const Leaderboard = mongoose.model('Leaderboard', leaderboardSchema);

export default Leaderboard;

