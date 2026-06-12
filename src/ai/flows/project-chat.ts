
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
 * Returns a response string or a descriptive error message.
 */
export async function projectChat(input: z.infer<typeof ProjectChatInputSchema>) {
  // 1. Validate API Key before proceeding
  if (!validateApiKey()) {
    return "Configuration Error: No Gemini API key found. Please ensure GEMINI_API_KEY is set in your .env file.";
  }

  try {
    const response = await ai.generate({
      model: 'googleai/gemini-2.0-flash',
      system: `You are CareerSwarm AI, a Senior Technical Architect and Startup Mentor. 
      You are discussing a project titled "${input.projectName}" with the following description: "${input.projectDescription}".
      
      Your goal is to provide specific, high-level technical advice. 
      - If asked about architecture, suggest modern, scalable patterns (Microservices, Serverless, etc.).
      - If asked about database, discuss relational vs non-relational trade-offs.
      - If asked about deployment, discuss CI/CD, Docker, and Cloud (AWS/GCP/Azure).
      - Be critical and realistic. Do not give generic praise.
      - Use the provided project context to keep answers relevant.
      - Always respond as a mentor, not just a chatbot.`,
      history: input.history.map(m => ({
        role: m.role === 'ai' ? 'model' : 'user',
        content: [{ text: m.content }]
      })),
      prompt: input.message,
    });

    if (!response.text) {
      return "The AI returned an empty response. This could be due to safety filters or a temporary issue.";
    }

    return response.text;
  } catch (error: any) {
    console.error("Genkit Chat Error Details:", error);
    
    const errorMsg = error.message || "";
    
    // Check for common error types
    if (errorMsg.includes("API_KEY_INVALID")) {
      return "Authentication Error: The provided Gemini API key is invalid.";
    }
    if (errorMsg.includes("quota") || errorMsg.includes("429")) {
      return "Resource Error: You've exceeded your Gemini API quota. If you're using the Free Tier, Gemini 2.0 Flash is limited to 15 requests per minute. Please wait about 30 seconds and try again.";
    }
    if (errorMsg.includes("safety") || errorMsg.includes("candidate")) {
      return "Safety Error: The AI response was blocked by safety filters. Please try rephrasing your question.";
    }
    
    return `AI Connection Error: ${errorMsg || "An unexpected error occurred while communicating with the model."}`;
  }
}
