import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  refreshToken: {
    type: String,
    default: null
  },
  wallet: {
    address: String,
    publicKey: String,
    privateKey: String, // Encrypted
    balance: {
      type: Number,
      default: 100 // Starting balance
    }
  },
  progress: {
    completedLessons: [{
      lessonId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Lesson'
      },
      completedAt: Date,
      score: Number
    }],
    totalXP: {
      type: Number,
      default: 0
    },
    level: {
      type: Number,
      default: 1
    }
  },
  miningStats: {
    totalBlocksMined: {
      type: Number,
      default: 0
    },
    totalCoinsEarned: {
      type: Number,
      default: 0
    },
    bestHashRate: {
      type: Number,
      default: 0
    }
  },
  achievements: [{
    achievementId: String,
    unlockedAt: {
      type: Date,
      default: Date.now
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: Date
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

export default User;

