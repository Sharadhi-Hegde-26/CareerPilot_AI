'use server';
/**
 * @fileOverview DevDNA ATS Evaluator - Strict Resume Analysis.
 *
 * - resumeOptimizationFeedback - A function that handles the resume optimization process.
 * - ResumeOptimizationFeedbackInput - The input type for the resumeOptimizationFeedback function.
 * - ResumeOptimizationFeedbackOutput - The return type for the resumeOptimizationFeedback function.
 */

import { ai, validateApiKey } from '@/ai/genkit';
import { z } from 'genkit';

const ResumeOptimizationFeedbackInputSchema = z.object({
  resumeContent: z.string().describe('The full text content of the resume.'),
  jobDescription: z.string().describe('The full text content of the job description.'),
});
export type ResumeOptimizationFeedbackInput = z.infer<typeof ResumeOptimizationFeedbackInputSchema>;

const ResumeOptimizationFeedbackOutputSchema = z.object({
  ats_analysis: z.object({
    ats_score: z.number().min(0).max(100),
    keyword_match: z.number().min(0).max(100),
    skills_match: z.number().min(0).max(100),
    experience_match: z.number().min(0).max(100),
    project_relevance: z.number().min(0).max(100),
    education_match: z.number().min(0).max(100),
    formatting_score: z.number().min(0).max(100),
    achievement_impact: z.number().min(0).max(100),
    missing_keywords: z.array(z.string()),
    missing_skills: z.array(z.string()),
    weak_sections: z.array(z.string()),
    red_flags: z.array(z.string()),
    strengths: z.array(z.string()),
  }),
  improvements: z.object({
    resume_mistakes: z.array(z.string()),
    resume_suggestions: z.array(z.string()),
    placement_readiness: z.enum(['Poor', 'Beginner', 'Intermediate', 'Job Ready', 'Industry Ready']),
  }),
});
export type ResumeOptimizationFeedbackOutput = z.infer<typeof ResumeOptimizationFeedbackOutputSchema>;

export async function resumeOptimizationFeedback(input: ResumeOptimizationFeedbackInput): Promise<ResumeOptimizationFeedbackOutput> {
  return resumeOptimizationFeedbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'resumeOptimizationPrompt',
  input: { schema: ResumeOptimizationFeedbackInputSchema },
  output: { schema: ResumeOptimizationFeedbackOutputSchema },
  prompt: `You are the DevDNA ATS Evaluator. Analyze the resume against the job description with extreme strictness.

ATS EVALUATION CRITERIA:
1. ATS Score: Overall matching score.
2. Keyword Match: Usage of industry terms.
3. Skills Match: Core technical and soft skills.
4. Experience Match: Years and relevance of roles.
5. Project Relevance: Impact and technical depth.
6. Education Match: Degrees and certifications.
7. Formatting: Parser compatibility.
8. Achievement Impact: Quantifiable results.

ATS RULES:
- Be extremely strict.
- Do not award more than 85 ATS score unless exceptional.
- Penalize keyword stuffing and generic descriptions.
- Penalize missing quantifiable achievements.
- Reward measurable impact and specific keywords.

Resume Content:
---
{{{resumeContent}}}
---

Job Description:
---
{{{jobDescription}}}
---

Carefully analyze and provide feedback in the specified JSON format.`,
});

const resumeOptimizationFeedbackFlow = ai.defineFlow(
  {
    name: 'resumeOptimizationFeedbackFlow',
    inputSchema: ResumeOptimizationFeedbackInputSchema,
    outputSchema: ResumeOptimizationFeedbackOutputSchema,
  },
  async (input) => {
    validateApiKey();
    try {
      const { output } = await prompt(input);
      if (!output) throw new Error('Failed to get output from ATS Evaluator.');
      return output;
    } catch (error: any) {
      throw new Error(error.message || 'An error occurred during resume optimization.');
    }
  }
);
