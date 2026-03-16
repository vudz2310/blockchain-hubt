import mongoose from 'mongoose';

const lessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    required: true
  },
  duration: {
    type: Number, // in minutes
    required: true
  },
  order: {
    type: Number,
    required: true
  },
  quiz: [{
    question: {
      type: String,
      required: true
    },
    options: [String],
    correctAnswer: {
      type: Number,
      required: true
    },
    explanation: String
  }],
  xpReward: {
    type: Number,
    default: 10
  },
  isLocked: {
    type: Boolean,
    default: false
  },
  prerequisites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson'
  }]
}, {
  timestamps: true
});

lessonSchema.index({ order: 1 });
lessonSchema.index({ difficulty: 1 });

const Lesson = mongoose.model('Lesson', lessonSchema);

export default Lesson;

