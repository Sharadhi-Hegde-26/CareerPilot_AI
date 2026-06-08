'use server';
/**
 * @fileOverview An AI interview coach that conducts mock interviews and provides feedback.
 *
 * - aiMockInterviewCoaching - A function that handles the mock interview process.
 * - AIMockInterviewCoachingInput - The input type for the aiMockInterviewCoaching function.
 * - AIMockInterviewCoachingOutput - The return type for the aiMockInterviewCoaching function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIMockInterviewCoachingInputSchema = z.object({
  jobDescription: z
    .string()
    .optional()
    .describe(
      'Optional: The job description for which the user is preparing. Use this to tailor questions.'
    ),
  resume: z
    .string()
    .optional()
    .describe(
      'Optional: The user\'s resume. Use this to ask personalized questions or assess relevance.'
    ),
  conversationHistory: z
    .array(
      z.object({
        question: z.string().describe('The question asked by the AI coach.'),
        answer: z.string().describe('The user\'s answer to the question.'),
      })
    )
    .optional()
    .describe('Previous question and answer pairs to maintain context.'),
  lastUserAnswer: z
    .string()
    .optional()
    .describe(
      'The user\'s most recent answer to the last question. This will be empty for the first turn.'
    ),
});
export type AIMockInterviewCoachingInput = z.infer<
  typeof AIMockInterviewCoachingInputSchema
>;

const AIMockInterviewCoachingOutputSchema = z.object({
  nextQuestion: z
    .string()
    .describe('The next interview question for the user to answer.'),
  feedback: z
    .string()
    .optional()
    .describe(
      'Personalized and constructive feedback on the user\'s last answer, focusing on clarity, relevance, and areas for improvement. Provide actionable advice and suggestions for improving the answer based on STAR method (if applicable).'
    ),
  score: z
    .number()
    .optional()
    .describe(
      'A numerical score from 1 to 10 for the last answer, where 1 is poor and 10 is excellent.'
    ),
  interviewCompleted: z
    .boolean()
    .default(false)
    .describe(
      'Set to true if the AI coach determines the interview is complete, and no more questions will be asked. This could be after a certain number of questions or a clear signal from the user.'
    ),
});
export type AIMockInterviewCoachingOutput = z.infer<
  typeof AIMockInterviewCoachingOutputSchema
>;

export async function aiMockInterviewCoaching(
  input: AIMockInterviewCoachingInput
): Promise<AIMockInterviewCoachingOutput> {
  return aiMockInterviewCoachingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiMockInterviewCoachPrompt',
  input: {schema: AIMockInterviewCoachingInputSchema},
  output: {schema: AIMockInterviewCoachingOutputSchema},
  prompt: `You are an AI interview coach designed to help job seekers practice for interviews.\nYour goal is to ask relevant questions, provide constructive feedback, and assess their performance.\n\n---\nJob Description (if provided):\n{{#if jobDescription}}{{{jobDescription}}}{{else}}No job description provided. Tailor questions to general roles.{{/if}}\n\nResume (if provided):\n{{#if resume}}{{{resume}}}{{else}}No resume provided. Focus on general skills and experience.{{/if}}\n\n---\nConversation History:\n{{#if conversationHistory}}\n{{#each conversationHistory}}\n  Q: {{{question}}}\n  A: {{{answer}}}\n{{/each}}\n{{else}}\n  No previous conversation. This is the start of the interview.\n{{/if}}\n\n---\n\n{{#if lastUserAnswer}}\n  User's Last Answer: "{{{lastUserAnswer}}}"\n\n  Based on the "User's Last Answer", provide specific, actionable feedback. Evaluate the answer's clarity, relevance to typical interview expectations, and how well it addresses the question. If applicable, suggest improvements using the STAR method (Situation, Task, Action, Result).\n  Then, provide a score from 1 to 10 (1 being poor, 10 being excellent).\n  Finally, ask the next relevant interview question.\n\n  Consider if the interview should be completed. If the user indicates they are done, or if a reasonable number of questions have been asked (e.g., 5-7 questions covering various aspects), you can set 'interviewCompleted' to true.\n{{else}}\n  This is the beginning of the mock interview. Start by asking an open-ended question that helps you understand the candidate better or is a common opening interview question. Do not provide feedback yet as there is no answer to evaluate.\n{{/if}}\n\nPlease format your response as a JSON object strictly following the provided schema.`,
});

const aiMockInterviewCoachingFlow = ai.defineFlow(
  {
    name: 'aiMockInterviewCoachingFlow',
    inputSchema: AIMockInterviewCoachingInputSchema,
    outputSchema: AIMockInterviewCoachingOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('AI coach did not return a valid response.');
    }
    return output;
  }
);
