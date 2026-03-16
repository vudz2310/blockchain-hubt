import mongoose from 'mongoose';

const blockSchema = new mongoose.Schema({
  index: {
    type: Number,
    required: true
  },
  timestamp: {
    type: Date,
    required: true,
    default: Date.now
  },
  data: {
    type: String,
    required: true
  },
  previousHash: {
    type: String,
    required: true
  },
  hash: {
    type: String,
    required: true,
    unique: true
  },
  nonce: {
    type: Number,
    required: true,
    default: 0
  },
  difficulty: {
    type: Number,
    default: 2
  },
  minedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  isValid: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for faster queries
blockSchema.index({ index: 1 });
// hash is already unique in field definition, avoid duplicate index declarations
// blockSchema.index({ hash: 1 });
blockSchema.index({ minedBy: 1 });

const Block = mongoose.model('Block', blockSchema);

export default Block;

