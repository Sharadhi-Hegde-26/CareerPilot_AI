
import { genkit } from "genkit";
import { googleAI } from "@genkit-ai/google-genai";

/**
 * Genkit configuration with Google AI (Gemini).
 */
export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY,
    }),
  ],
});

/**
 * Checks if a valid AI API key is configured.
 */
export function validateApiKey() {
  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!key || key === 'your_api_key_here') {
    return false;
  }
  return true;
}
