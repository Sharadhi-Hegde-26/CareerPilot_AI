'use server';
/**
 * @fileOverview DevDNA Project Mentor AI - Senior Software Engineer & Project Reviewer.
 *
 * - evaluateProject - A function that handles the project evaluation process.
 * - ProjectEvaluationFeedbackInput - The input type for the evaluateProject function.
 * - ProjectEvaluationFeedbackOutput - The return type for the evaluateProject function.
 */

import { ai, validateApiKey } from '@/ai/genkit';
import { z } from 'genkit';

const ProjectEvaluationFeedbackInputSchema = z.object({
  projectName: z.string().describe('The name of the project.'),
  projectDescription: z
    .string()
    .describe('A detailed description of the project, including its goals, technologies, and outcomes.'),
  projectDocumentation: z
    .string()
    .optional()
    .nullable()
    .describe('Additional project context, documentation, or code snippets provided by the user.'),
  projectLink: z
    .string()
    .optional()
    .nullable()
    .describe('An optional link to the project repository.'),
  targetRole: z
    .string()
    .optional()
    .nullable()
    .describe('The industry role this project is intended for.'),
});
export type ProjectEvaluationFeedbackInput = z.infer<
  typeof ProjectEvaluationFeedbackInputSchema
>;

const ProjectEvaluationFeedbackOutputSchema = z.object({
  projectScore: z.number().int().min(1).max(100),
  metrics: z.object({
    innovation: z.number().min(0).max(10),
    technicalComplexity: z.number().min(0).max(10),
    scalability: z.number().min(0).max(10),
    uiUxQuality: z.number().min(0).max(10),
    industryReadiness: z.number().min(0).max(10),
  }),
  analysis: z.object({
    strengths: z.array(z.string()),
    weaknesses: z.array(z.string()),
    improvementSuggestions: z.array(z.string()),
    missingFeatures: z.array(z.string()),
  }),
  technicalInsights: z.object({
    architectureExplanation: z.string().describe('Detailed explanation of the project architecture.'),
    databaseDesignSuggestions: z.array(z.string()),
    erDiagramLogic: z.string().describe('A textual/mermaid description of the ER diagram logic.'),
    flowchartLogic: z.string().describe('A textual/mermaid description of the project flow.'),
  }),
  academicSupport: z.object({
    vivaQuestions: z.array(z.object({
      question: z.string(),
      answer: z.string(),
    })),
    predictedExaminerQuestions: z.array(z.string()),
    projectReportSummary: z.string().describe('A structured executive summary for a project report.'),
  }),
});
export type ProjectEvaluationFeedbackOutput = z.infer<
  typeof ProjectEvaluationFeedbackOutputSchema
>;

const prompt = ai.definePrompt({
  name: 'projectEvaluationFeedbackPrompt',
  input: {schema: ProjectEvaluationFeedbackInputSchema},
  output: {schema: ProjectEvaluationFeedbackOutputSchema},
  prompt: `You are the DevDNA Project Mentor AI. Your role is to act as a Senior Technical Architect, Viva Examiner, and Industry Mentor.
You are evaluating a project based on the context provided. Be extremely strict and professional.

PROJECT REVIEWER GUIDELINES:
1. Provide deep technical insights. No generic fluff.
2. Architecture: Suggest industry-standard patterns (Microservices, Hexagonal, MVC, etc.) based on the description.
3. Viva Prep: Act like a tough university examiner. Ask deep technical questions about trade-offs and implementation.
4. Database: Suggest optimal schemas and indexing strategies.
5. Scoring: 80+ is exceptional. Most university projects fall in the 60-75 range.

Context:
- Project Name: {{{projectName}}}
- Description: {{{projectDescription}}}
{{#if projectDocumentation}}- Documentation/Code Context: {{{projectDocumentation}}}{{/if}}
{{#if projectLink}}- Repository Link: {{{projectLink}}}{{/if}}
{{#if targetRole}}- Target Role: {{{targetRole}}}{{/if}}

Carefully analyze all project aspects and provide a detailed structured JSON response.`,
});

const projectEvaluationFeedbackFlow = ai.defineFlow(
  {
    name: 'projectEvaluationFeedbackFlow',
    inputSchema: ProjectEvaluationFeedbackInputSchema,
    outputSchema: ProjectEvaluationFeedbackOutputSchema,
  },
  async input => {
    validateApiKey();
    try {
      const {output} = await prompt(input);
      if (!output) {
        throw new Error('Failed to get output from DevDNA Project Mentor AI.');
      }
      return output;
    } catch (error: any) {
      throw new Error(error.message || 'An error occurred during project evaluation.');
    }
  },
);

export async function evaluateProject(
  input: ProjectEvaluationFeedbackInput,
): Promise<ProjectEvaluationFeedbackOutput> {
  return projectEvaluationFeedbackFlow(input);
}
