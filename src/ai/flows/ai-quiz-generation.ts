
'use server';

/**
 * @fileOverview A quiz generation AI agent that creates quizzes from user uploaded notes.
 *
 * - generateQuiz - A function that handles the quiz generation process.
 * - GenerateQuizInput - The input type for the generateQuiz function.
 * - GenerateQuizOutput - The return type for the generateQuiz function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateQuizInputSchema = z.object({
  notes: z
    .string()
    .describe("The notes from which to generate the quiz questions."),
  quizType: z.enum(["multiple choice", "true/false", "short answer"]).describe("The type of quiz questions to generate."),
  numberOfQuestions: z.number().int().min(1).max(20).default(10).describe("The number of quiz questions to generate."),
});
export type GenerateQuizInput = z.infer<typeof GenerateQuizInputSchema>;

const QuestionSchema = z.object({
  question: z.string(),
  options: z.array(z.string()).optional().describe("A list of options for multiple choice questions."),
  answer: z.string(),
});

const GenerateQuizOutputSchema = z.object({
  questions: z.array(QuestionSchema),
});
export type GenerateQuizOutput = z.infer<typeof GenerateQuizOutputSchema>;


export async function generateQuiz(input: GenerateQuizInput): Promise<GenerateQuizOutput> {
  return generateQuizFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateQuizPrompt',
  input: {schema: GenerateQuizInputSchema},
  output: {schema: GenerateQuizOutputSchema},
  prompt: `You are a quiz generator that creates quizzes from uploaded notes.

  Create a quiz based on the following notes, following the specified type and question number.

  Notes: {{{notes}}}
  Quiz Type: {{{quizType}}}
  Number of Questions: {{{numberOfQuestions}}}

  Make sure the quiz is accurate and covers the main points of the notes. Ensure that the questions are appropriate for the specified quiz type.
  For multiple choice questions, provide 4 options. For true/false, the answer should be "True" or "False".
  `,
});

const generateQuizFlow = ai.defineFlow(
  {
    name: 'generateQuizFlow',
    inputSchema: GenerateQuizInputSchema,
    outputSchema: GenerateQuizOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
