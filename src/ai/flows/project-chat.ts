'use server';
/**
 * @fileOverview CareerSwarm AI Project Discussion Flow.
 * Handles interactive follow-up questions about project architecture and implementation.
 */

import { ai, validateApiKey } from "@/ai/genkit";
import { z } from "zod";

const ProjectChatInputSchema = z.object({
  projectName: z.string(),
  projectDescription: z.string(),
  history: z.array(z.object({
    role: z.enum(['ai', 'user']),
    content: z.string(),
  })),
  message: z.string(),
});

/**
 * Handles the chat interaction using Gemini AI.
 */
export async function projectChat(input: z.infer<typeof ProjectChatInputSchema>) {
  if (!validateApiKey()) {
    return "Configuration Error: No valid Gemini API key found. Please ensure GEMINI_API_KEY is set in your .env file and starts with 'AIzaSy'.";
  }

  try {
    const response = await ai.generate({
      // Using gemini-1.5-flash as it has more stable free-tier quotas than 2.0 experimental
      model: 'googleai/gemini-1.5-flash',
      system: `You are CareerSwarm AI, a Senior Technical Architect and Startup Mentor. 
      You are discussing a project titled "${input.projectName}" with the following description: "${input.projectDescription}".
      
      Your goal is to provide specific, high-level technical advice. 
      - Suggest modern, scalable patterns (Microservices, Serverless, etc.).
      - Discuss relational vs non-relational trade-offs.
      - Discuss CI/CD, Docker, and Cloud (AWS/GCP/Azure).
      - Be critical and realistic. Use project context to keep answers relevant.
      - Always respond as a mentor.`,
      history: input.history.map(m => ({
        role: m.role === 'ai' ? 'model' : 'user',
        content: [{ text: m.content }]
      })),
      prompt: input.message,
    });

    if (!response.text) {
      return "The AI returned an empty response. This could be due to safety filters.";
    }

    return response.text;
  } catch (error: any) {
    console.error("Genkit Chat Error Details:", error);
    
    const errorMsg = error.message || "";
    
    // Detailed error handling for the user
    if (errorMsg.includes("API_KEY_INVALID") || errorMsg.includes("403") || errorMsg.includes("401")) {
      return "Authentication Error: The API key provided is invalid or has the wrong permissions. Please ensure you're using a key from Google AI Studio (starts with 'AIzaSy').";
    }
    
    if (errorMsg.includes("quota") || errorMsg.includes("429")) {
      return "Resource Error: Quota exceeded. The Free Tier is limited to 15 requests per minute. Please wait 10-20 seconds and try again.";
    }
    
    if (errorMsg.includes("safety") || errorMsg.includes("blocked")) {
      return "Safety Error: The response was blocked. Please rephrase your question.";
    }
    
    return `AI Connection Error: ${errorMsg || "An unexpected error occurred."}`;
  }
}
