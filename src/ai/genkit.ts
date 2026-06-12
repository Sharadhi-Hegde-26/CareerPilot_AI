
/**
 * @fileOverview Inert Genkit configuration. 
 * External AI features (Gemini/OpenAI) have been replaced with local rule-based logic 
 * to ensure privacy and offline functionality without requiring API keys.
 */

// This file is kept as a placeholder. The app no longer requires GEMINI_API_KEY.
export const ai = null;

/**
 * Validates if the environment is ready. 
 * Since we use local logic, this always returns true.
 */
export function validateApiKey() { 
  return true; 
}
