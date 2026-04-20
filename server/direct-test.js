require('dotenv').config();

async function listAvailableModels() {
  const key = process.env.GEMINI_API_KEY;
  
  console.log('Fetching available models for your API key...\n');
  
  // Call ListModels API
  const url = `https://generativelanguage.googleapis.com/v1/models?key=${key}`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.error) {
      console.log('❌ Error:', data.error.message);
      console.log('Code:', data.error.code);
      return;
    }
    
    console.log('✅ Available models for your API key:\n');
    
    // Filter and display only Gemini models with generateContent support
    const geminiModels = data.models?.filter(m => 
      m.name.includes('gemini') && 
      m.supportedGenerationMethods?.includes('generateContent')
    ) || [];
    
    if (geminiModels.length === 0) {
      console.log('❌ No Gemini models with generateContent support found.');
      console.log('Raw models list:', JSON.stringify(data.models, null, 2));
    } else {
      geminiModels.forEach(m => {
        const name = m.name.replace('models/', '');
        console.log(`  ✅ ${name}`);
        console.log(`     Version: ${m.version}`);
        console.log(`     Methods: ${m.supportedGenerationMethods?.join(', ')}`);
        console.log('');
      });
      
      console.log('\n🎯 USE ONE OF THESE MODEL NAMES IN YOUR CODE:');
      geminiModels.forEach(m => {
        console.log(`   "${m.name.replace('models/', '')}"`);
      });
    }
    
  } catch (e) {
    console.log('Error:', e.message);
  }
}

// Also test a few specific model names that might work
async function testSpecificModels() {
  const key = process.env.GEMINI_API_KEY;
  
  console.log('\n=== TESTING SPECIFIC MODEL NAMES ===\n');
  
  const modelsToTry = [
    'gemini-1.5-pro-002',
    'gemini-1.5-flash-002', 
    'gemini-1.5-flash-8b',
    'gemini-1.0-pro-002',
    'gemini-1.0-pro-vision-001',
    'gemini-pro'
  ];
  
  for (const modelName of modelsToTry) {
    const url = `https://generativelanguage.googleapis.com/v1/models/${modelName}:generateContent?key=${key}`;
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: "Say 'works'" }] }]
        })
      });
      
      const data = await response.json();
      
      if (!data.error && data.candidates) {
        console.log(`✅ ${modelName}: WORKS`);
      } else {
        console.log(`❌ ${modelName}: ${data.error?.message?.substring(0, 60)}`);
      }
    } catch (e) {
      console.log(`❌ ${modelName}: ${e.message}`);
    }
  }
}

(async () => {
  await listAvailableModels();
  await testSpecificModels();
})();