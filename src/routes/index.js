const express = require('express');
const router = express.Router();
const bankingService = require('../services/banking.service');
const intentService = require('../services/intent.service');
const faqService = require('../services/faq.service');
const responseService = require('../services/response.service');
const chatController = require('../controllers/chat.controller');

// Main Chatbot endpoint
router.post('/chat', chatController.handleChat.bind(chatController));

// Logs endpoint for Analytics
router.get('/logs', chatController.getLogs.bind(chatController));

// legacy test route
router.get('/test', async (req, res) => {
  try {
    const query = req.query.q || 'Hello';
    const status = bankingService.getTestStatus();
    
    // Process pipeline
    const detected_intent = await intentService.detectIntent(query);
    const faq_data = await faqService.processQuery(query);
    const final_reply = await responseService.generateResponse(query, detected_intent, faq_data.answer);
    
    res.status(200).json({ 
      status, 
      query, 
      detected_intent,
      source: faq_data.source,
      final_reply
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
