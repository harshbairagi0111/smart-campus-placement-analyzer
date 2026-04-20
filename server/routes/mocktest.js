const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const MockTest = require('../models/MockTest');
const { generateMockQuestions } = require('../services/gemini');

const fallbackQuestions = [
  { question: "What is the difference between == and === in JavaScript?", options: ["== checks value only, === checks value and type", "== checks type only, === checks value and type", "Both are same", "None of the above"], correctAnswer: 0 },
  { question: "Which algorithm finds shortest path in weighted graph?", options: ["DFS", "Dijkstra's Algorithm", "Merge Sort", "Binary Search"], correctAnswer: 1 },
  { question: "What does ACID stand for in databases?", options: ["Atomicity, Consistency, Isolation, Durability", "Other", "Other", "Other"], correctAnswer: 0 },
  { question: "Which is true about React Virtual DOM?", options: ["Updates real DOM directly", "Lightweight copy of actual DOM", "Slower", "Doesn't exist"], correctAnswer: 1 },
  { question: "SQL command to retrieve data?", options: ["GET", "PULL", "EXTRACT", "SELECT"], correctAnswer: 3 }
].map(q => ({ ...q, userAnswer: null, isCorrect: false }));

router.post('/generate', auth, async (req, res) => {
  try {
    const { domain, field, company } = req.body;
    if (!domain || !field) return res.status(400).json({ message: 'Domain and field required' });
    let questions;
    try {
      questions = await generateMockQuestions(domain, field, company);
    } catch (e) {
      questions = fallbackQuestions;
    }
    res.json({ questions, domain, field, company });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/submit', auth, async (req, res) => {
  try {
    const { domain, field, company, questions, timeTaken } = req.body;
    let score = 0;
    questions.forEach(q => { if (q.userAnswer === q.correctAnswer) score++; });
    const test = new MockTest({
      userId: req.userId, domain, field, company: company || '',
      questions, score, totalQuestions: questions.length,
      percentage: Math.round((score / questions.length) * 100), timeTaken
    });
    await test.save();
    res.json({ test });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/history', auth, async (req, res) => {
  const tests = await MockTest.find({ userId: req.userId }).sort({ createdAt: -1 });
  res.json(tests);
});

module.exports = router;