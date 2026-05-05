const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function listModels() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  
  console.log("Testing embeddings...");
  try {
    const model = genAI.getGenerativeModel({ model: "embedding-001" });
    await model.embedContent("test");
    console.log("✅ Success with embedding-001");
  } catch (e) {
    console.error("❌ Failed with embedding-001:", e.message);
  }

  try {
    const model = genAI.getGenerativeModel({ model: "text-embedding-004" });
    await model.embedContent("test");
    console.log("✅ Success with text-embedding-004");
  } catch (e) {
    console.error("❌ Failed with text-embedding-004:", e.message);
  }

  console.log("\nTesting generation...");
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent("Hello");
    console.log("✅ Success with gemini-1.5-flash:", result.response.text());
  } catch (e) {
    console.error("❌ Failed with gemini-1.5-flash:", e.message);
  }
}

listModels();
