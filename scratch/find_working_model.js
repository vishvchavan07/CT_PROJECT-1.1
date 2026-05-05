const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function testAll() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const models = [
    "gemini-1.5-flash",
    "gemini-1.5-flash-latest",
    "gemini-2.0-flash",
    "gemini-pro",
    "gemini-1.0-pro"
  ];

  for (const modelName of models) {
    try {
      console.log(`Testing ${modelName}...`);
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent("Hello");
      console.log(`✅ Success with ${modelName}: ${result.response.text().substring(0, 20)}...`);
    } catch (e) {
      console.error(`❌ Failed with ${modelName}: ${e.message}`);
    }
  }
}

testAll();
