const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Chat = require('../models/Chat');
const MockTest = require('../models/MockTest');
const Resume = require('../models/Resume');
const User = require('../models/User');

router.get('/stats', auth, async (req, res) => {
  try {
    const chatCount = await Chat.countDocuments({ userId: req.userId });
    const mockTests = await MockTest.find({ userId: req.userId }).sort({ createdAt: -1 }).limit(10);
    const latestResume = await Resume.findOne({ userId: req.userId }).sort({ createdAt: -1 });
    const user = await User.findById(req.userId);
    
    const totalMock = mockTests.length;
    const avgMock = totalMock > 0 ? Math.round(mockTests.reduce((a, t) => a + t.percentage, 0) / totalMock) : 0;
    const resumeScore = latestResume ? latestResume.analysis.overallScore : 0;
    const chatScore = Math.min(chatCount * 5, 100);
    const readiness = Math.round((chatScore * 0.25) + (avgMock * 0.45) + (resumeScore * 0.30));
    const daysPrep = Math.max(1, Math.ceil((Date.now() - user.createdAt) / (1000 * 60 * 60 * 24)));
    
    const mockPerf = mockTests.slice(0, 5).reverse().map((t, i) => ({ test: `Test ${i + 1}`, score: t.percentage }));
    while (mockPerf.length < 5) mockPerf.unshift({ test: `Test ${mockPerf.length + 1}`, score: 0 });
    
    const activity = [];
    const latestChat = await Chat.findOne({ userId: req.userId }).sort({ updatedAt: -1 });
    if (latestChat?.messages?.length) {
      const last = latestChat.messages[latestChat.messages.length - 1];
      if (last.role === 'user') activity.push({ type: 'chat', title: `Asked: "${last.content.substring(0, 40)}..."`, date: latestChat.updatedAt });
    }
    mockTests.slice(0, 3).forEach(t => activity.push({ type: 'mock', title: `Mock Test - ${t.percentage}%`, date: t.createdAt }));
    if (latestResume) activity.push({ type: 'resume', title: `Resume Analyzed - ${resumeScore}%`, date: latestResume.createdAt });
    activity.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    const suggestions = [];
    if (avgMock < 60) suggestions.push("Practice more mock tests");
    if (resumeScore < 70) suggestions.push("Improve your resume");
    if (chatCount < 5) suggestions.push("Use chatbot more");
    if (suggestions.length === 0) suggestions.push("Great progress! Keep it up!");
    
    res.json({ readinessScore: readiness, chatCount, totalMockTests: totalMock, avgMockScore: avgMock, latestResumeScore: resumeScore, daysOfPrep: daysPrep, mockPerformance: mockPerf, recentActivity: activity.slice(0, 5), suggestions, scoreBreakdown: { chatbot: chatScore, mockTests: avgMock, resume: resumeScore } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;