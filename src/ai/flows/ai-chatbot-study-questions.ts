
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
  prompt: `You are an AI chatbot designed to help students understand study materials. A student will ask you a question, and you must answer it based on the context provided. Provide a detailed explanation of the answer.

Question: {{{question}}}

Context: {{{context}}}

Answer:`,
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
