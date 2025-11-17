'use server';

/**
 * @fileOverview Generates response options for the imposter player in the AmongUs IRL game.
 *
 * - generateImposterResponses - A function that generates imposter responses.
 * - ImposterResponseInput - The input type for the generateImposterResponses function.
 * - ImposterResponseOutput - The return type for the generateImposterResponses function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ImposterResponseInputSchema = z.object({
  word: z.string().describe('The word that the crewmates are responding to.'),
  numResponses: z.number().describe('The number of response options to generate.'),
});
export type ImposterResponseInput = z.infer<typeof ImposterResponseInputSchema>;

const ImposterResponseOutputSchema = z.object({
  responses: z.array(z.string()).describe('An array of possible responses for the imposter.'),
});
export type ImposterResponseOutput = z.infer<typeof ImposterResponseOutputSchema>;

export async function generateImposterResponses(input: ImposterResponseInput): Promise<ImposterResponseOutput> {
  return imposterResponseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'imposterResponsePrompt',
  input: {schema: ImposterResponseInputSchema},
  output: {schema: ImposterResponseOutputSchema},
  prompt: `You are generating responses for an imposter in a game similar to Among Us, but played in real life. The crewmates are given a word and asked to say something related to it.

  Your job is to generate a list of {{numResponses}} possible responses that an imposter could use to blend in and appear as though they are a crewmate who knows the word.

  The current word is: {{word}}

  Make the responses short and simple so that the imposter player is able to choose one easily during the game. Vary the responses and make them realistic.
  Ensure responses don't give the game away by being too generic or too specific.

  Output in JSON format.`,
});

const imposterResponseFlow = ai.defineFlow(
  {
    name: 'imposterResponseFlow',
    inputSchema: ImposterResponseInputSchema,
    outputSchema: ImposterResponseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
