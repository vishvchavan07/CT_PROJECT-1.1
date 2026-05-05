const { HfInference } = require('@huggingface/inference');
require('dotenv').config();

/**
 * AI SERVICE (Hugging Face)
 * Provides conversational fallback using Hugging Face Inference API.
 */
class AIService {
  constructor() {
    this.apiKey = process.env.HF_TOKEN;
    this.hf = this.apiKey ? new HfInference(this.apiKey) : null;
  }

  async generateResponse(query) {
    if (!this.apiKey || !this.hf) {
      console.error('[AIService] No HF_TOKEN available.');
      return null;
    }
    try {
      const prompt = `You are FinAssist, a professional and friendly banking assistant. 
Answer the following user query concisely and helpfully.
User Query: ${query}
FinAssist:`;

      const result = await this.hf.textGeneration({
        model: 'HuggingFaceH4/zephyr-7b-beta',
        inputs: prompt,
        parameters: { max_new_tokens: 150, return_full_text: false }
      });
      return result.generated_text.trim();

    } catch (error) {
      console.error('[AI Error (HuggingFace)]:', error.message);
      return null;
    }
  }
}

module.exports = new AIService();
