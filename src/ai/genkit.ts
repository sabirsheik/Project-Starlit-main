import {genkit, GenkitError} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

function getGoogleAIPlugin() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    // We are likely in a serverless environment and will use Application Default Credentials.
    // Or, we are in a dev environment and don't have the key which is a developer error.
    return googleAI();
  }
  return googleAI({apiKey});
}

export const ai = genkit({
  plugins: [getGoogleAIPlugin()],
});
