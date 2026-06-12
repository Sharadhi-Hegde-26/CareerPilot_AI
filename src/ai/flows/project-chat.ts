
'use server';
/**
 * @fileOverview CareerSwarm AI Project Discussion Flow.
 * Handles interactive follow-up questions about project architecture and implementation.
 */

import { ai } from "@/ai/genkit";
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

export async function projectChat(input: z.infer<typeof ProjectChatInputSchema>) {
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
      - Use the provided project context to keep answers relevant.`,
      history: input.history.map(m => ({
        role: m.role === 'ai' ? 'model' : 'user',
        content: [{ text: m.content }]
      })),
      prompt: input.message,
    });

    return response.text;
  } catch (error: any) {
    console.error("AI Chat Error:", error);
    return "I'm having trouble connecting to my neural network. Please check your GEMINI_API_KEY.";
  }
}
