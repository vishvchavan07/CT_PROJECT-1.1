const { HfInference } = require('@huggingface/inference');
const dataset = require('../data/banking_dataset.json');
require('dotenv').config();

/**
 * DATASET SERVICE
 * Responsible for matching user queries against the local banking dataset using Semantic Proximity.
 * Migrated to Hugging Face for state-of-the-art embeddings.
 */
class DatasetService {
  constructor() {
    this.data = dataset;
    this.apiKey = process.env.HF_TOKEN;
    this.hf = this.apiKey ? new HfInference(this.apiKey) : null;
    this.embeddedData = [];
    this.isReady = false;
  }

  async init() {
    if (!this.apiKey) {
      console.warn('[DatasetService] HF_TOKEN not set. Skipping semantic embeddings — keyword search will be used.');
      this.isReady = true;
      return;
    }

    console.log('⚙️ Initializing dataset embeddings via Hugging Face...');
    for (const entry of this.data) {
       try {
         const embedding = await this.getEmbedding(entry.question);
         if (embedding) {
           this.embeddedData.push({
             ...entry,
             embedding: embedding
           });
         }
       } catch (e) {
         console.error('Failed to embed:', entry.question, e.message);
       }
    }
    this.isReady = true;
    console.log(`✅ Dataset embeddings ready. (${this.embeddedData.length}/${this.data.length} entries embedded)`);
  }

  async getEmbedding(text) {
    if (!this.hf) return null;
    try {
      const result = await this.hf.featureExtraction({
        model: 'sentence-transformers/all-MiniLM-L6-v2',
        inputs: text
      });
      return result;
    } catch (error) {
      console.error(`[HuggingFace Embedding Error]: ${error.message}`);
      return null;
    }
  }

  cosineSimilarity(vecA, vecB) {
    if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
    let dotProduct = 0.0;
    let normA = 0.0;
    let normB = 0.0;
    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }
    if (normA === 0 || normB === 0) return 0;
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  async searchDataset(query) {
    if (!query) return null;

    if (this.isReady && this.embeddedData.length > 0) {
      console.log(`[Dataset Semantic Search] Query: "${query}"`);
      try {
          const queryVec = await this.getEmbedding(query);
          
          if (queryVec) {
            let bestMatch = null;
            let highestScore = -1;

            for (const entry of this.embeddedData) {
                const score = this.cosineSimilarity(queryVec, entry.embedding);
                if (score > highestScore) {
                    highestScore = score;
                    bestMatch = entry;
                }
            }
            
            console.log(`[Semantic Match] Score: ${highestScore.toFixed(2)}, Q: ${bestMatch?.question}`);

            if (highestScore > 0.75 && bestMatch) {
                return bestMatch.answer;
            }
          }
      } catch (e) {
          console.error('Embedding search error:', e.message);
      }
    }

    console.log(`[Dataset Keyword Search] Query: "${query}"`);
    const lowerQuery = query.toLowerCase();
    for (const entry of this.data) {
      const match = entry.keywords.some(keyword =>
        lowerQuery.includes(keyword.toLowerCase())
      );
      if (match) {
        console.log(`[Keyword Match Found]: ${entry.question}`);
        return entry.answer;
      }
    }

    return null;
  }
}

module.exports = new DatasetService();
