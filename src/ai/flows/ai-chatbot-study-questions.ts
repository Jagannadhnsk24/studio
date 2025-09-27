
// src/ai/flows/ai-chatbot-study-questions.ts
'use server';
/**
 * @fileOverview An AI chatbot to assist students with study questions.
 *
 * - answerStudyQuestion - A function that answers study questions using AI.
 * - AnswerStudyQuestionInput - The input type for the answerStudyQuestion function.
 * - AnswerStudyQuestionOutput - The return type for the answerStudyQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnswerStudyQuestionInputSchema = z.object({
  question: z.string().describe('The study question to be answered.'),
  context: z.string().describe('The context or study material related to the question.'),
});
export type AnswerStudyQuestionInput = z.infer<typeof AnswerStudyQuestionInputSchema>;

const AnswerStudyQuestionOutputSchema = z.object({
  answer: z.string().describe('The answer to the study question.'),
  explanation: z.string().describe('A detailed explanation of the answer.'),
});
export type AnswerStudyQuestionOutput = z.infer<typeof AnswerStudyQuestionOutputSchema>;

export async function answerStudyQuestion(input: AnswerStudyQuestionInput): Promise<AnswerStudyQuestionOutput> {
  return answerStudyQuestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'answerStudyQuestionPrompt',
  input: {schema: AnswerStudyQuestionInputSchema},
  output: {schema: AnswerStudyQuestionOutputSchema},
  prompt: `You are a helpful AI study assistant. Your goal is to answer a student's question based on the provided study material context.

Follow these rules:
1.  First, analyze the provided "Context" to see if it contains the answer to the "Question".
2.  If the context contains a relevant answer, formulate your answer based *primarily* on the information in the context.
3.  If the context is empty or does not contain information relevant to the question, state that you couldn't find the answer in the provided materials, but then try to answer the question based on your general knowledge.
4.  Provide a concise answer first, followed by a more detailed explanation.

Context:
"{{context}}"

Question:
"{{question}}"
`,
});

const answerStudyQuestionFlow = ai.defineFlow(
  {
    name: 'answerStudyQuestionFlow',
    inputSchema: AnswerStudyQuestionInputSchema,
    outputSchema: AnswerStudyQuestionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
