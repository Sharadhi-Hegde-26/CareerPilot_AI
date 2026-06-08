import { genkit } from "genkit";
import { googleAI } from "@genkit-ai/google-genai";

// Startup Diagnostics (Server-side console only)
if (typeof window === 'undefined') {
  console.log("--- CareerPilot AI Diagnostics ---");
  console.log("GEMINI_API_KEY exists:", !!process.env.GEMINI_API_KEY);
  console.log("GOOGLE_API_KEY exists:", !!process.env.GOOGLE_API_KEY);
  console.log("----------------------------------");
}

export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY,
    }),
  ],
});

/**
 * Validates if the Gemini API key is present.
 * Throws a specific error message if the key is missing.
 */
export function validateApiKey() {
  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!key) {
    throw new Error("MISSING_API_KEY: Gemini API key is not configured. Please add GEMINI_API_KEY to environment variables.");
  }
}
