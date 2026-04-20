const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { GoogleGenerativeAI } = require('@google/generative-ai');

router.get('/status', auth, async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey || apiKey.includes('your_gemini') || apiKey.includes('your_')) {
      return res.json({
        status: 'error',
        apiKeyConfigured: false,
        message: 'GEMINI_API_KEY not configured in .env file',
        currentModel: null,
        recommendation: null,
        apiWorking: false
      });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    const prompt = `I am building a Placement Preparation Platform with these features:
1. AI Chatbot for placement/interview Q&A
2. Mock Test Generator (domain-specific MCQs)
3. Resume Analyzer (score + suggestions)

Which Gemini AI model is best for this use case and why? Give a short 3-line answer.`;
    
    const result = await model.generateContent(prompt);
    const response = result.response.text();
    
    res.json({
      status: 'success',
      apiKeyConfigured: true,
      currentModel: 'gemini-1.5-flash',
      apiWorking: true,
      recommendation: response,
      message: 'API is working perfectly!'
    });
    
  } catch (error) {
    res.json({
      status: 'error',
      apiKeyConfigured: !!process.env.GEMINI_API_KEY,
      currentModel: 'gemini-1.5-flash',
      apiWorking: false,
      recommendation: null,
      message: error.message || 'API call failed. Check your API key or internet connection.'
    });
  }
});

module.exports = router;