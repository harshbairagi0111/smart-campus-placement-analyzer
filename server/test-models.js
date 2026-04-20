require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function diagnose() {
  console.log('=== GEMINI API DIAGNOSTICS ===\n');
  
  // Test different API versions and model names
  const configs = [
    // Try v1 (stable) first
    { model: 'gemini-1.5-pro', apiVersion: 'v1' },
    { model: 'gemini-1.5-flash', apiVersion: 'v1' },
    { model: 'gemini-1.0-pro', apiVersion: 'v1' },
    // Then v1beta
    { model: 'gemini-1.5-pro-latest', apiVersion: 'v1beta' },
    { model: 'gemini-2.0-flash-exp', apiVersion: 'v1beta' },
    // Legacy names
    { model: 'gemini-pro', apiVersion: 'v1' },
  ];
  
  for (const config of configs) {
    try {
      console.log(`Testing: ${config.model} (API: ${config.apiVersion})...`);
      
      // Create new instance with specific API version
      const testGenAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY, {
        apiVersion: config.apiVersion
      });
      
      const model = testGenAI.getGenerativeModel({ model: config.model });
      const result = await model.generateContent('Say "works"');
      const text = result.response.text();
      
      console.log(`   ✅ SUCCESS: ${config.model} works!`);
      console.log(`   Response: "${text.trim()}"\n`);
      
    } catch (e) {
      const status = e.status || 'unknown';
      const msg = e.message?.substring(0, 80) || 'Unknown error';
      console.log(`   ❌ FAILED [${status}]: ${msg}\n`);
    }
  }
}

diagnose();