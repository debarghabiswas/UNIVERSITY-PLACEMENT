
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const listModels = async () => {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    // For listing models, we might need to use the model directly or a manager if available in SDK
    // The SDK documentation typically hides the listModels endpoint, but we can try to find a model that works
    // or use a known valid one like 'gemini-pro' to test connection.
    
    // Actually, SDK usually exposes this via getGenerativeModel for specific interaction.
    // There isn't a direct helper to list models in the high-level SDK easily without looking at docs.
    // BUT we can try to instantiate a model and run a simple text prompt.
    
    const modelNames = ['gemini-flash-latest', 'gemini-1.5-flash', 'gemini-1.5-flash-latest', 'gemini-1.5-flash-001', 'gemini-1.5-flash-8b', 'gemini-pro', 'gemini-1.0-pro'];
    
    console.log('Testing models...');
    
    for (const name of modelNames) {
        try {
            const model = genAI.getGenerativeModel({ model: name });
            const result = await model.generateContent('Hello');
            console.log(`✅ Model available: ${name}`);
        } catch (e) {
            console.log(`❌ Model failed: ${name} - ${e.message.split(']')[1] || e.message}`);
        }
    }
    
  } catch (error) {
    console.error('Error:', error);
  }
};

listModels();
