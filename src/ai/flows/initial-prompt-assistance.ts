'use server';

/**
 * @fileOverview Provides initial conversation starters for new users.
 *
 * - getInitialPrompts - A function that retrieves suggested conversation starters.
 * - InitialPromptsOutput - The return type for the getInitialPrompts function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const InitialPromptsOutputSchema = z.object({
  prompts: z.array(z.string()).describe('An array of suggested conversation starters.'),
});
export type InitialPromptsOutput = z.infer<typeof InitialPromptsOutputSchema>;

export async function getInitialPrompts(): Promise<InitialPromptsOutput> {
  return initialPromptsFlow();
}

const initialPromptsPrompt = ai.definePrompt({
  name: 'initialPromptsPrompt',
  output: {schema: InitialPromptsOutputSchema},
  prompt: `You are an AI life coach. Generate a list of 3-5 questions or prompts that a new user could use to begin their coaching journey.  The prompts should be open-ended to encourage reflection and exploration.

Output in JSON format:
`,
});

const initialPromptsFlow = ai.defineFlow(
  {
    name: 'initialPromptsFlow',
    outputSchema: InitialPromptsOutputSchema,
  },
  async () => {
    const {output} = await initialPromptsPrompt();
    return output!;
  }
);
