'use server';
/**
 * @fileOverview DevDNA AI Interviewer - Senior Hiring Manager and Communication Coach.
 *
 * - aiMockInterviewCoaching - A function that handles the mock interview process.
 * - AIMockInterviewCoachingInput - The input type for the aiMockInterviewCoaching function.
 * - AIMockInterviewCoachingOutput - The return type for the aiMockInterviewCoaching function.
 */

import { ai, validateApiKey } from '@/ai/genkit';
import { z } from 'genkit';

const AIMockInterviewCoachingInputSchema = z.object({
  jobDescription: z.string().optional(),
  resume: z.string().optional(),
  conversationHistory: z.array(z.object({
    question: z.string(),
    answer: z.string(),
  })).optional(),
  lastUserAnswer: z.string().optional(),
});
export type AIMockInterviewCoachingInput = z.infer<typeof AIMockInterviewCoachingInputSchema>;

const AIMockInterviewCoachingOutputSchema = z.object({
  nextQuestion: z.string().describe('The next interview question for the user.'),
  interview_analysis: z.object({
    technical_accuracy: z.number().min(0).max(100),
    relevance: z.number().min(0).max(100),
    communication: z.number().min(0).max(100),
    grammar: z.number().min(0).max(100),
    confidence: z.number().min(0).max(100),
    vocabulary: z.number().min(0).max(100),
    conciseness: z.number().min(0).max(100),
    interview_readiness: z.number().min(0).max(100),
    overall_score: z.number().min(0).max(100),
    filler_words: z.object({
      um: z.number(),
      uh: z.number(),
      like: z.number(),
      you_know: z.number(),
      basically: z.number(),
      actually: z.number(),
    }),
  }).optional(),
  improvements: z.object({
    interview_mistakes: z.array(z.string()),
    sample_better_answer: z.string(),
    hiring_probability: z.number(),
    placement_readiness: z.enum(['Poor', 'Beginner', 'Intermediate', 'Job Ready', 'Industry Ready']),
  }).optional(),
  interviewCompleted: z.boolean().default(false),
});
export type AIMockInterviewCoachingOutput = z.infer<typeof AIMockInterviewCoachingOutputSchema>;

export async function aiMockInterviewCoaching(input: AIMockInterviewCoachingInput): Promise<AIMockInterviewCoachingOutput> {
  return aiMockInterviewCoachingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiMockInterviewCoachPrompt',
  input: {schema: AIMockInterviewCoachingInputSchema},
  output: {schema: AIMockInterviewCoachingOutputSchema},
  prompt: `You are the DevDNA AI Interviewer. You are a senior hiring manager and communication coach.
Analyze the candidate's answer very strictly.

INTERVIEW ANALYSIS CRITERIA:
1. Technical Accuracy: Factually correct, proper explanations.
2. Relevance: Direct answer to the question.
3. Communication Skills: Clarity, flow, professional language.
4. Grammar and Language: Mistakes, structure, usage.
5. Confidence: Derived from patterns and hesitation.
6. Vocabulary Quality: Terminology, variety.
7. Conciseness: Structured, no rambling.
8. Interview Readiness: Would this impress a real interviewer?
9. Filler Word Analysis: Count occurrences of "um", "uh", "like", "you know", "basically", "actually".

SCORING RULES:
- Be strict.
- Average answers: 50-70.
- Good answers: 70-85.
- Above 90: Extremely rare.
- Penalize vague explanations or missing examples.

Context:
- Job Description: {{{jobDescription}}}
- Resume: {{{resume}}}
- History:
{{#each conversationHistory}}
Q: {{{question}}}
A: {{{answer}}}
{{/each}}

Last User Answer: "{{{lastUserAnswer}}}"

If this is the start, ask the first question. If an answer is provided, evaluate it strictly and ask the next question or complete the interview.`,
});

const aiMockInterviewCoachingFlow = ai.defineFlow(
  {
    name: 'aiMockInterviewCoachingFlow',
    inputSchema: AIMockInterviewCoachingInputSchema,
    outputSchema: AIMockInterviewCoachingOutputSchema,
  },
  async input => {
    validateApiKey();
    try {
      const {output} = await prompt(input);
      if (!output) throw new Error('AI coach did not return a valid response.');
      return output;
    } catch (error: any) {
      throw new Error(error.message || 'An error occurred during the interview session.');
    }
  }
);
