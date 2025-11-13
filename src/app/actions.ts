
"use server";

import { revalidatePath } from "next/cache";
import { addMessageToSession, giveFeedback, setBusinessProfile } from "@/lib/firebase/firestore";
import { aiCoachPersonalizedResponses } from "@/ai/flows/ai-coach-personalized-responses";
import { summarizeBusinessProfile } from "@/ai/flows/summarize-business-profile";
import type { BusinessProfile } from "@/lib/types";


export async function sendMessage(userId: string, sessionId: string, message: string) {
    if (!userId) {
        throw new Error("User not authenticated");
    }

    // 1. Add user message to Firestore
    await addMessageToSession(userId, sessionId, { text: message, role: 'user' });
    
    // Revalidate the path to show the user's message immediately
    revalidatePath(`/dashboard/session/${sessionId}`);

    // 2. Get AI response using the Genkit flow
    const aiResponse = await aiCoachPersonalizedResponses({
        userId: userId,
        sessionId: sessionId,
        message: message,
    });

    // 3. Add AI response to Firestore
    if (aiResponse.response) {
        await addMessageToSession(userId, sessionId, { text: aiResponse.response, role: 'assistant' });
        
        // Revalidate the path again to show the assistant's response
        revalidatePath(`/dashboard/session/${sessionId}`);
    }

    return { success: true };
}

export async function handleFeedback(userId: string, sessionId: string, messageId: string, feedback: 1 | -1) {
     if (!userId) {
        throw new Error("User not authenticated");
    }
    await giveFeedback(userId, sessionId, messageId, feedback);
    revalidatePath(`/dashboard/session/${sessionId}`);
    return { success: true };
}

export async function saveBusinessProfile(userId: string, profileData: Omit<BusinessProfile, 'createdAt' | 'uid' | 'aiSummary'>) {
    if (!userId) {
        throw new Error("User not authenticated");
    }
    await setBusinessProfile(userId, profileData);
    
    // The summary generation is now called from the client form,
    // so we just revalidate and return a success message.
    revalidatePath('/dashboard/business-profile');
    
    return { success: true, message: "Profile saved. Generating summary..." };
}

export async function giveBusinessSummaryFeedback(userId: string, type: 'thumbs_up' | 'thumbs_down') {
    if (!userId) {
        throw new Error("User not authenticated");
    }
    // This is a placeholder. In a real app you'd store this feedback.
    console.log(`User ${userId} gave ${type} feedback on the business summary.`);
    return { success: true };
}
