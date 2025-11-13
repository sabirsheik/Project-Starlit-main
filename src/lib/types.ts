import type { Timestamp } from "firebase/firestore";

// Stored in /users/{userId}
export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  bio?: string;
  preferences?: {
    tone?: string;
    depth?: string;
  };
}

// Stored as subcollection in Session documents
export interface Message {
  id: string;
  text: string;
  role: 'user' | 'assistant';
  timestamp: Timestamp;
  feedback?: 1 | -1;
}

// Stored in /users/{userId}/sessions/{sessionId}
export interface Session {
  id: string;
  userId: string;
  startTime: Timestamp;
  summary?: string;
  messages: Message[];
}

// Stored in /businessProfiles/{userId}
export interface BusinessProfile {
    uid: string; 
    businessName: string;
    website?: string;
    competitors?: string;
    industry: string;
    targetAudience: string;
    coreOffer: string;
    businessGoals?: string;
    mainChallenges?: string;
    description: string;
    aiSummary?: AISummary;
    createdAt: Timestamp;
    updatedAt?: Timestamp;
}

export interface AISummary {
  snapshot: string;
  value_proposition: string;
  audience_personas: {
    name: string;
    age_range: string;
    jobs: string[];
    pain_points: string[];
    aspirations: string[];
  }[];
  top_differentiators: string[];
  recommended_offers: {
    type: "Core" | "Lead Magnet" | "Upsell";
    title: string;
    one_line: string;
    why_it_works: string;
    recommended_channels: ("paid" | "organic" | "partnerships")[];
  }[];
  brand_voice: string;
  quick_action_plan: string[];
  confidence: string;
}
