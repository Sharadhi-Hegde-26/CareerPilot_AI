'use server';
/**
 * @fileOverview An AI agent that provides tailored feedback and suggestions to optimize a resume for ATS compliance and a target job description.
 *
 * - resumeOptimizationFeedback - A function that handles the resume optimization process.
 * - ResumeOptimizationFeedbackInput - The input type for the resumeOptimizationFeedback function.
 * - ResumeOptimizationFeedbackOutput - The return type for the resumeOptimizationFeedback function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ResumeOptimizationFeedbackInputSchema = z.object({
  resumeContent: z.string().describe('The full text content of the resume.'),
  jobDescription: z.string().describe('The full text content of the job description.'),
});
export type ResumeOptimizationFeedbackInput = z.infer<typeof ResumeOptimizationFeedbackInputSchema>;

const ResumeOptimizationFeedbackOutputSchema = z.object({
  overallScore: z.number().describe('An overall score for the resume (0-100) based on ATS compliance and job relevance.'),
  generalFeedback: z.string().describe('General feedback on the resume, highlighting its strengths and weaknesses.'),
  atsComplianceSuggestions: z.array(z.string()).describe('Specific suggestions to improve the resume for ATS (Applicant Tracking System) compliance.'),
  jobSpecificSuggestions: z.array(z.string()).describe('Specific suggestions to tailor the resume content to the provided job description.'),
});
export type ResumeOptimizationFeedbackOutput = z.infer<typeof ResumeOptimizationFeedbackOutputSchema>;

export async function resumeOptimizationFeedback(input: ResumeOptimizationFeedbackInput): Promise<ResumeOptimizationFeedbackOutput> {
  return resumeOptimizationFeedbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'resumeOptimizationPrompt',
  input: { schema: ResumeOptimizationFeedbackInputSchema },
  output: { schema: ResumeOptimizationFeedbackOutputSchema },
  prompt: `You are an expert career coach and resume optimization specialist.
Your task is to analyze a given resume against a specific job description and provide comprehensive feedback to optimize it for both ATS compliance and the target role.

Critique the resume for:
1.  **ATS Compliance**: Identify formatting, keywords, and structural issues that might hinder ATS parsing or ranking.
2.  **Job Relevance**: Assess how well the resume's experience, skills, and achievements align with the job description's requirements.
3.  **Overall Impact**: Provide general feedback on clarity, conciseness, and professionalism.

Provide an overall score out of 100, general feedback, and specific, actionable suggestions for ATS compliance and tailoring to the job.

Resume:
---
{{{resumeContent}}}
---

Job Description:
---
{{{jobDescription}}}
---

Carefully analyze and provide feedback in the specified JSON format. Ensure all sections are populated with relevant and detailed advice.`,
});

const resumeOptimizationFeedbackFlow = ai.defineFlow(
  {
    name: 'resumeOptimizationFeedbackFlow',
    inputSchema: ResumeOptimizationFeedbackInputSchema,
    outputSchema: ResumeOptimizationFeedbackOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to get output from resume optimization prompt.');
    }
    return output;
  }
);
