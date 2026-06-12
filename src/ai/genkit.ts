import { genkit } from "genkit";
import { googleAI } from "@genkit-ai/google-genai";

/**
 * Genkit configuration with Google AI (Gemini).
 * Standard Gemini API keys from AI Studio start with 'AIzaSy'.
 */
export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: 
        process.env.GEMINI_API_KEY || 
        process.env.GOOGLE_API_KEY || 
        process.env.GOOGLE_GENAI_API_KEY ||
        process.env.MINI_API_KEY, 
    }),
  ],
});

/**
 * Checks if a valid AI API key is configured.
 */
export function validateApiKey() {
  const key = 
    process.env.GEMINI_API_KEY || 
    process.env.GOOGLE_API_KEY || 
    process.env.GOOGLE_GENAI_API_KEY ||
    process.env.MINI_API_KEY;
    
  if (!key || key === 'your_api_key_here') {
    return false;
  }
  
  // Basic validation: AI Studio keys usually start with AIzaSy
  if (!key.startsWith('AIzaSy')) {
    console.warn("Warning: The provided key does not start with 'AIzaSy'. It may be an incorrect key type (like an OAuth secret).");
  }

  return true;
}
