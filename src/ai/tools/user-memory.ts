
'use server';
/**
 * @fileOverview Genkit tools for retrieving user information from Firestore.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import {
  getUserProfile,
  getBusinessProfile,
  getSession,
} from '@/lib/firebase/firestore'; // Switch to client-side functions
import type { Session, BusinessProfile, UserProfile } from '@/lib/types';


// Tool to get user profile
export const getUserProfileTool = ai.defineTool(
  {
    name: 'getUserProfile',
    description: "Retrieves the user's main profile information (name, email, bio).",
    inputSchema: z.object({
      userId: z.string(),
    }),
    outputSchema: z.custom<UserProfile>(),
  },
  async ({ userId }) => {
    const profile = await getUserProfile(userId);
    if (!profile) {
      throw new Error('User profile not found.');
    }
    return profile;
  }
);

// Tool to get business profile
export const getBusinessProfileTool = ai.defineTool(
  {
    name: 'getBusinessProfile',
    description: "Retrieves the user's detailed business profile.",
    inputSchema: z.object({
      userId: z.string(),
    }),
    outputSchema: z.custom<BusinessProfile | null>(),
  },
  async ({ userId }) => {
    const businessProfile = await getBusinessProfile(userId);
    return businessProfile;
  }
);

// Tool to get session history
export const getSessionHistoryTool = ai.defineTool(
  {
    name: 'getSessionHistory',
    description: 'Retrieves the message history for a given session.',
    inputSchema: z.object({
      userId: z.string(),
      sessionId: z.string(),
    }),
    outputSchema: z.custom<Session>(),
  },
  async ({ userId, sessionId }) => {
    const session = await getSession(userId, sessionId);
    if (!session) {
      throw new Error('Session not found.');
    }
    return session;
  }
);
