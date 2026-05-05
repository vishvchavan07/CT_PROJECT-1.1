const datasetService = require('../services/dataset.service');
const aiService = require('../services/ai.service');

/**
 * CHAT CONTROLLER
 * Flow: Search Dataset (Primary) -> AI Fallback (Secondary) -> Final Fallback
 */
exports.handleChat = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    console.log("Query:", message);

    // 1. PRIMARY: SEARCH LOCAL DATASET (Semantic)
    const datasetAnswer = await datasetService.searchDataset(message);
    
    if (datasetAnswer) {
      console.log("Dataset Match:", datasetAnswer);
      return res.json({
        reply: datasetAnswer,
        intent: "faq",
        confidence: 0.9
      });
    }

    // 2. SECONDARY: AI FALLBACK (GEMINI)
    console.log(`[AI Fallback] engaging Gemini for: ${message}`);
    const aiReply = await aiService.generateResponse(message);

    if (aiReply) {
      return res.json({
        reply: aiReply,
        intent: "ai",
        confidence: 0.8
      });
    }

    // 3. FINAL FAILSAFE
    return res.json({
      reply: "Please ask a banking-related question like 'how to block card'.",
      intent: "fallback",
      confidence: 0.3
    });

  } catch (error) {
    console.error(`[Chat Error]: ${error.message}`);
    res.status(500).json({ 
      reply: "System error pulse detected. Please try again later.",
      error: error.message 
    });
  }
};