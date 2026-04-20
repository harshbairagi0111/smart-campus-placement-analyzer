const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  domain: { type: String, required: true },
  field: { type: String, required: true },
  content: String,
  filename: String,
  analysis: {
    overallScore: { type: Number, default: 0 },
    skills: { type: Number, default: 0 },
    projects: { type: Number, default: 0 },
    keywords: { type: Number, default: 0 },
    formatting: { type: Number, default: 0 },
    suggestions: [String],
    weakAreas: [String],
    recommendedCompanies: [String]
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Resume', resumeSchema);