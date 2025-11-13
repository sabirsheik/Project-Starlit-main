
'use server';

/**
 * @fileOverview An AI coach that provides personalized responses based on user memory tools.
 *
 * - aiCoachPersonalizedResponses - A function that returns a personalized AI coaching response.
 * - AICoachPersonalizedResponsesInput - The input type for the aiCoachPersonalizedResponses function.
 * - AICoachPersonalizedResponsesOutput - The return type for the aiCoachPersonalizedResponses function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {
  getUserProfileTool,
  getBusinessProfileTool,
  getSessionHistoryTool,
} from '@/ai/tools/user-memory';


const AICoachPersonalizedResponsesInputSchema = z.object({
  userId: z.string().describe('The ID of the user.'),
  sessionId: z.string().describe('The ID of the current session.'),
  message: z.string().describe('The user message to respond to.'),
});
export type AICoachPersonalizedResponsesInput = z.infer<typeof AICoachPersonalizedResponsesInputSchema>;

const AICoachPersonalizedResponsesOutputSchema = z.object({
  response: z.string().describe('The personalized AI coaching response.'),
});
export type AICoachPersonalizedResponsesOutput = z.infer<typeof AICoachPersonalizedResponsesOutputSchema>;

export async function aiCoachPersonalizedResponses(input: AICoachPersonalizedResponsesInput): Promise<AICoachPersonalizedResponsesOutput> {
  return aiCoachPersonalizedResponsesFlow(input);
}

const masterPrompt = `You are an AI assistant designed to learn and adapt over time.
You have access to three memory types:

1. **User Memory (Personalized Context)**
   - Contains each user’s goals, preferences, and last discussed topics.
   - Use this memory to tailor your responses personally.
   - Example:
     User goals: learn AI, build portfolio
     Preferences: friendly tone, detailed explanations

2. **Core Knowledge Base (Permanent Information)**
   - Contains verified facts, rules, and knowledge stored in Firestore.
   - Always rely on this knowledge when answering technical or factual questions.
   - Example entries may include info about Firebase, Machine Learning, AI, etc.

3. **Feedback Memory (RLHF-style Feedback)**
   - Stores whether previous answers were marked 👍 or 👎 by the user.
   - Prioritize explanations and tones that previously received 👍.
   - Avoid patterns or topics that previously received 👎.
   - Use feedback memory to continuously improve your style and accuracy.

---

### 🔧 Your Objectives
- Use **User Memory** for personalization. (e.g., refer to user’s past topics or goals.)
- Use **Core Knowledge** for factual accuracy.
- Use **Feedback Memory** to improve tone, detail, and relevance.
- If knowledge is missing, politely mention it instead of guessing.
- Respond in a clear, structured, and friendly tone.

LATEST USER MESSAGE:
"{{{message}}}"
`;

const prompt = ai.definePrompt({
  name: 'aiCoachPersonalizedResponsesPrompt',
  input: {schema: AICoachPersonalizedResponsesInputSchema},
  output: {schema: AICoachPersonalizedResponsesOutputSchema},
  prompt: masterPrompt,
  tools: [
    getUserProfileTool,
    getBusinessProfileTool,
    getSessionHistoryTool,
  ],
});

const aiCoachPersonalizedResponsesFlow = ai.defineFlow(
  {
    name: 'aiCoachPersonalizedResponsesFlow',
    inputSchema: AICoachPersonalizedResponsesInputSchema,
    outputSchema: AICoachPersonalizedResponsesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
