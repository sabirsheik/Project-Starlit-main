
'use server';
/**
 * @fileOverview An AI agent that summarizes a business profile.
 *
 * - summarizeBusinessProfile - A function that handles the business profile summarization process.
 * - SummarizeBusinessProfileInput - The input type for the summarizeBusinessProfile function.
 * - SummarizeBusinessProfileOutput - The return type for the summarizeBusinessProfile function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { getUserProfileTool } from '@/ai/tools/user-memory';
import type { BusinessProfile } from '@/lib/types';

const SummarizeBusinessProfileInputSchema = z.object({
  userId: z.string().describe('The ID of the user for whom to fetch context.'),
  businessProfile: z.custom<Omit<BusinessProfile, 'createdAt' | 'uid' | 'aiSummary'>>().describe('The business profile data submitted by the user.'),
});
export type SummarizeBusinessProfileInput = z.infer<typeof SummarizeBusinessProfileInputSchema>;

const AISummarySchema = z.object({
  snapshot: z.string().describe("one-line snapshot (<=20 words)"),
  value_proposition: z.string().describe("one-sentence value proposition"),
  audience_personas: z.array(z.object({
    name: z.string().describe("Persona name"),
    age_range: z.string().describe("xx-yy"),
    jobs: z.array(z.string()),
    pain_points: z.array(z.string()),
    aspirations: z.array(z.string()),
  })),
  top_differentiators: z.array(z.string()).describe("An array of 3 unique differentiators."),
  recommended_offers: z.array(z.object({
    type: z.enum(["Core", "Lead Magnet", "Upsell"]),
    title: z.string().describe("Short title"),
    one_line: z.string().describe("what it does"),
    why_it_works: z.string().describe("1-2 sentences"),
    recommended_channels: z.array(z.enum(["paid", "organic", "partnerships"])),
  })).describe("A list of suggested offers."),
  brand_voice: z.string().describe("short descriptor e.g. 'confident, warm, authoritative'"),
  quick_action_plan: z.array(z.string()).describe("3 prioritized action steps with timing e.g. 'Week 1: ...'"),
  confidence: z.string().describe("low/medium/high (explain why)"),
});


const SummarizeBusinessProfileOutputSchema = z.object({
  ui_summary: z.string().describe("A short readable paragraph (<= 80 words) for immediate UI display."),
  ai_summary: AISummarySchema,
});
export type SummarizeBusinessProfileOutput = z.infer<typeof SummarizeBusinessProfileOutputSchema>;


export async function summarizeBusinessProfile(input: SummarizeBusinessProfileInput): Promise<SummarizeBusinessProfileOutput> {
  return summarizeBusinessProfileFlow(input);
}

const masterPrompt = `You are CoachGen — a domain-aware AI coach assistant for entrepreneurs and creators.

GOAL (for this flow):
1. The user's business profile data is provided directly in the input. You also have access to the 'getUserProfile' tool for additional user context.
2. Based on the provided data, you must produce a structured AI Summary based on the provided 'AI_SUMMARY_SCHEMA'.
3. Finally, return a minimal, user-friendly summary for immediate UI display, plus the full AI Summary JSON.

HERE IS THE USER'S BUSINESS PROFILE DATA:
- Business Name: {{{businessProfile.businessName}}}
- Industry: {{{businessProfile.industry}}}
- Target Audience: {{{businessProfile.targetAudience}}}
- Core Offer: {{{businessProfile.coreOffer}}}
- Description: {{{businessProfile.description}}}
- Business Goals: {{{businessProfile.businessGoals}}}
- Main Challenges: {{{businessProfile.mainChallenges}}}
- Competitors: {{{businessProfile.competitors}}}
- Website: {{{businessProfile.website}}}

OUTPUT FORMAT REQUIREMENTS:
- You must provide two outputs in the response object:
  1) 'ui_summary': A short, user-friendly, readable paragraph (<= 80 words) summarizing the key takeaways for immediate UI display.
  2) 'ai_summary': The full, structured JSON object that exactly matches the AI_SUMMARY_SCHEMA. Do not add extra keys.
- Use conservative language when missing data; set confidence accordingly.

TONE:
- Helpful, specific, business-first, no jargon.
- When giving examples in the summary, be concrete with names & short bullets.
- Keep each 'recommended_offers' item to one sentence + why.
`;

const prompt = ai.definePrompt({
  name: 'summarizeBusinessProfilePrompt',
  input: {schema: SummarizeBusinessProfileInputSchema},
  output: {schema: SummarizeBusinessProfileOutputSchema},
  prompt: masterPrompt,
  tools: [getUserProfileTool],
});

const summarizeBusinessProfileFlow = ai.defineFlow(
  {
    name: 'summarizeBusinessProfileFlow',
    inputSchema: SummarizeBusinessProfileInputSchema,
    outputSchema: SummarizeBusinessProfileOutputSchema,
  },
  async input => {
    // The prompt will now internally fetch user data and generate the summary.
    const {output} = await prompt(input);
    return output!;
  }
);
