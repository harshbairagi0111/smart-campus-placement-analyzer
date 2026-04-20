const mongoose = require('mongoose');

const mockTestSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  domain: { type: String, required: true },
  field: { type: String, required: true },
  company: { type: String, default: '' },
  questions: [{
    question: String,
    options: [String],
    correctAnswer: Number,
    userAnswer: { type: Number, default: null },
    isCorrect: { type: Boolean, default: false }
  }],
  score: { type: Number, required: true },
  totalQuestions: { type: Number, required: true },
  percentage: { type: Number, required: true },
  timeTaken: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('MockTest', mockTestSchema);