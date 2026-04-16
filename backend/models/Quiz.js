const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
  fileId: { type: mongoose.Schema.Types.ObjectId, ref: 'File', required: true },
  title: { type: String, required: true },
  questions: [{
    questionText: String,
    options: [String],
    correctAnswer: String,
    explanation: String
  }],
  attempts: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    score: Number,
    takenAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Quiz', quizSchema);
