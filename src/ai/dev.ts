import { config } from 'dotenv';
config({ path: '.env.local' });

import '@/ai/flows/initial-prompt-assistance.ts';
import '@/ai/flows/ai-coach-session-summary.ts';
import '@/ai/flows/ai-coach-personalized-responses.ts';
import '@/ai/tools/user-memory.ts';
