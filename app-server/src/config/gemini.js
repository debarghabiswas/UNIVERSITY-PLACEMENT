import { GoogleGenerativeAI } from '@google/generative-ai';

// Lazy initialization of Gemini AI - initialize when needed, not at import time
let genAI = null;

const initializeGemini = () => {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY not found in environment variables');
    }
    console.log(`🔑 Initializing Gemini with API key: ${apiKey.substring(0, 30)}...`);
    genAI = new GoogleGenerativeAI(apiKey);
  }
  return genAI;
};

/**
 * Get Gemini model instance
 * @param {string} modelName - Model name (default: gemini-flash-latest)
 * @returns {Object} Gemini model instance
 */
const getGeminiModel = (modelName = 'gemini-2.5-flash') => {
  try {
    const ai = initializeGemini();
    return ai.getGenerativeModel({ model: modelName });
  } catch (error) {
    console.error('Failed to get Gemini model:', error.message);
    throw error;
  }
};

export { getGeminiModel };
export { initializeGemini };
