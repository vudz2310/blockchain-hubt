import mongoose from 'mongoose';

const mempoolSchema = new mongoose.Schema({
  txId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  from: {
    type: String,
    required: true,
    index: true
  },
  to: {
    type: String,
    required: true,
    index: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  fee: {
    type: Number,
    required: true,
    min: 0,
    default: 0.001
  },
  signature: {
    type: String,
    required: true
  },
  data: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['pending', 'picked', 'confirmed', 'failed'],
    default: 'pending',
    index: true
  },
  priority: {
    type: Number,
    default: 0 // Higher fee = higher priority
  },
  pickedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  pickedAt: {
    type: Date,
    default: null
  },
  confirmedInBlock: {
    hash: String,
    index: Number
  },
  attempts: {
    type: Number,
    default: 0
  },
  lastAttempt: Date,
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
mempoolSchema.index({ status: 1, priority: -1, createdAt: 1 });
mempoolSchema.index({ from: 1, status: 1 });
mempoolSchema.index({ to: 1, status: 1 });
mempoolSchema.index({ expiresAt: 1 });

// Calculate priority based on fee
mempoolSchema.pre('save', function(next) {
  if (this.isModified('fee') || this.isNew) {
    // Higher fee = higher priority
    this.priority = this.fee * 1000;
  }
  next();
});

// Method to pick transaction for mining
mempoolSchema.statics.pickTransactionsForMining = async function(limit = 5) {
  return await this.find({
    status: 'pending',
    expiresAt: { $gt: new Date() }
  })
    .sort({ priority: -1, createdAt: 1 })
    .limit(limit);
};

// Method to mark as picked
mempoolSchema.methods.markAsPicked = async function(userId) {
  this.status = 'picked';
  this.pickedBy = userId;
  this.pickedAt = new Date();
  this.attempts += 1;
  this.lastAttempt = new Date();
  await this.save();
};

// Method to confirm transaction
mempoolSchema.methods.confirm = async function(blockHash, blockIndex) {
  this.status = 'confirmed';
  this.confirmedInBlock = {
    hash: blockHash,
    index: blockIndex
  };
  await this.save();
};

// Method to fail transaction
mempoolSchema.methods.fail = async function() {
  this.status = 'failed';
  await this.save();
};

// Method to reset to pending if picked but not confirmed
mempoolSchema.statics.resetStaleTransactions = async function() {
  const staleTime = new Date(Date.now() - 5 * 60 * 1000); // 5 minutes
  
  await this.updateMany(
    {
      status: 'picked',
      pickedAt: { $lt: staleTime }
    },
    {
      $set: { status: 'pending', pickedBy: null, pickedAt: null }
    }
  );
};

// Method to clean expired transactions
mempoolSchema.statics.cleanExpired = async function() {
  await this.deleteMany({
    expiresAt: { $lt: new Date() },
    status: { $nin: ['confirmed'] }
  });
};

const Mempool = mongoose.model('Mempool', mempoolSchema);

export default Mempool;

