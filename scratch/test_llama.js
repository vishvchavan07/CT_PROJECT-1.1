const OpenAI = require("openai");
require("dotenv").config();

async function test() {
  const openai = new OpenAI({
    baseURL: "https://router.huggingface.co/v1",
    apiKey: process.env.HF_API_KEY,
  });

  try {
    console.log(`Testing Llama via Hugging Face Router...`);
    const completion = await openai.chat.completions.create({
      model: "meta-llama/Llama-3.1-8B-Instruct",
      messages: [{ role: "user", content: "What is the capital of France?" }],
    });
    console.log(`✅ Success: ${completion.choices[0].message.content}`);
  } catch (err) {
    console.log(`❌ Failed: ${err.message}`);
  }
}

test();
