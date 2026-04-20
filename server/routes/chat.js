const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Chat = require('../models/Chat');
const { generateChatResponse } = require('../services/gemini');

router.get('/history', auth, async (req, res) => {
  const chats = await Chat.find({ userId: req.userId }).sort({ updatedAt: -1 }).select('title updatedAt');
  res.json(chats);
});

router.get('/:chatId', auth, async (req, res) => {
  const chat = await Chat.findOne({ _id: req.params.chatId, userId: req.userId });
  if (!chat) return res.status(404).json({ message: 'Not found' });
  res.json(chat);
});

router.post('/message', auth, async (req, res) => {
  try {
    const { chatId, message } = req.body;
    let chat = chatId ? await Chat.findOne({ _id: chatId, userId: req.userId }) : null;
    if (!chat) chat = new Chat({ userId: req.userId, title: message.substring(0, 40) + '...', messages: [] });
    
    chat.messages.push({ role: 'user', content: message });
    const history = chat.messages.slice(0, -1).map(m => ({ role: m.role, parts: [{ text: m.content }] }));
    
    let response;
    try {
      response = await generateChatResponse(history, message);
    } catch (e) {
      response = "I'm your AI assistant! Ask about placements, DSA, System Design, or interview tips.";
    }
    
    chat.messages.push({ role: 'model', content: response });
    chat.updatedAt = new Date();
    await chat.save();
    res.json({ chat, response });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;