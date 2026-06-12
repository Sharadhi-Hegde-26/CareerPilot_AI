
import { genkit } from "genkit";
import { googleAI } from "@genkit-ai/google-genai";

/**
 * Genkit configuration with Google AI (Gemini).
 * Attempts to load API keys from multiple common environment variable names.
 */
export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: 
        process.env.GEMINI_API_KEY || 
        process.env.GOOGLE_API_KEY || 
        process.env.GOOGLE_GENAI_API_KEY ||
        process.env.MINI_API_KEY, // Added support for the custom name seen in your screenshot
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
  return true;
}
