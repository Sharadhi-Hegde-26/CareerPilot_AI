'use server';
/**
 * @fileOverview A Genkit flow for evaluating professional projects and providing feedback.
 *
 * - evaluateProject - A function that handles the project evaluation process.
 * - ProjectEvaluationFeedbackInput - The input type for the evaluateProject function.
 * - ProjectEvaluationFeedbackOutput - The return type for the evaluateProject function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProjectEvaluationFeedbackInputSchema = z.object({
  projectName: z.string().describe('The name of the project.'),
  projectDescription: z
    .string()
    .describe('A detailed description of the project, including its goals, technologies used, and outcomes.'),
  projectLink: z
    .string()
    .url()
    .optional()
    .describe('An optional link to the project repository or live demo.'),
  targetRole: z
    .string()
    .optional()
    .describe('The type of role or industry the project is being optimized for.'),
});
export type ProjectEvaluationFeedbackInput = z.infer<
  typeof ProjectEvaluationFeedbackInputSchema
>;

const ProjectEvaluationFeedbackOutputSchema = z.object({
  marketRelevance: z
    .string()
    .describe('Feedback on the project\'s relevance to current market trends and demands.'),
  impactAssessment: z
    .string()
    .describe('An assessment of the project\'s potential or actual impact, including its contribution to problem-solving or innovation.'),
  improvementSuggestions: z
    .array(z.string())
    .describe('A list of actionable suggestions for improving the project or its presentation.'),
  overallScore: z.number().int().min(1).max(100).describe('An overall score for the project out of 100.'),
});
export type ProjectEvaluationFeedbackOutput = z.infer<
  typeof ProjectEvaluationFeedbackOutputSchema
>;

const prompt = ai.definePrompt({
  name: 'projectEvaluationFeedbackPrompt',
  input: {schema: ProjectEvaluationFeedbackInputSchema},
  output: {schema: ProjectEvaluationFeedbackOutputSchema},
  prompt: `You are an expert AI career coach specializing in evaluating professional projects and technical portfolios.
Your task is to analyze the provided project details and offer comprehensive feedback on its market relevance, potential impact, and actionable suggestions for improvement.
Consider the following:
- **Market Relevance**: How well does the project align with current industry trends, technological demands, and desired skills for a {{{targetRole}}} role?
- **Impact Assessment**: What problems does the project solve? What value does it create? How significant are its outcomes or potential contributions?
- **Improvement Suggestions**: Provide specific, constructive advice on how the project could be enhanced, both technically and in terms of its presentation to potential employers.

Project Name: {{{projectName}}}
Project Description: {{{projectDescription}}}
{{#if projectLink}}Project Link: {{{projectLink}}}{{/if}}
{{#if targetRole}}Target Role/Industry: {{{targetRole}}}{{/if}}

Provide your feedback in a structured JSON format as described in the output schema.`,
});

const projectEvaluationFeedbackFlow = ai.defineFlow(
  {
    name: 'projectEvaluationFeedbackFlow',
    inputSchema: ProjectEvaluationFeedbackInputSchema,
    outputSchema: ProjectEvaluationFeedbackOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('Failed to get output from project evaluation prompt.');
    }
    return output;
  },
);

export async function evaluateProject(
  input: ProjectEvaluationFeedbackInput,
): Promise<ProjectEvaluationFeedbackOutput> {
  return projectEvaluationFeedbackFlow(input);
}
