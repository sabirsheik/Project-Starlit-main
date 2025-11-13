
import {
  collection,
  query,
  getDocs,
  addDoc,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  Timestamp,
  orderBy,
  limit,
  setDoc,
  serverTimestamp,
  onSnapshot,
  writeBatch,
} from 'firebase/firestore';
import type { UserProfile, Message, BusinessProfile, Session } from '../types';
import { initializeFirebase } from '@/firebase';
import { summarizeBusinessProfile } from '@/ai/flows/summarize-business-profile';

// This function is for CLIENT-SIDE usage only.
function getDb() {
  return initializeFirebase().firestore;
}

// User Profile
export async function createUserProfile(uid: string, data: Partial<UserProfile>) {
  const db = getDb();
  await setDoc(doc(db, 'users', uid), { uid, ...data }, { merge: true });
}

export async function updateUserProfile(uid: string, data: Partial<UserProfile>) {
    const db = getDb();
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, data);
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
    const db = getDb();
    const profileSnap = await getDoc(doc(db, 'users', userId));
    if (!profileSnap.exists()) return null;
    return profileSnap.data() as UserProfile;
}

// Client-side function to create a new session and add the first message
export async function createSessionWithMessage(userId: string, firstMessage: string): Promise<string> {
    const db = getDb();
    
    // 1. Create the session document first.
    const sessionRef = await addDoc(collection(db, 'users', userId, 'sessions'), {
        userId: userId,
        startTime: Timestamp.now(),
        summary: "Session initiated.",
    });

    // 2. Update the session with its own ID for easy reference.
    await updateDoc(sessionRef, { id: sessionRef.id });

    // 3. Now that the session exists, add the first message to its subcollection.
    const messageRef = await addDoc(collection(sessionRef, 'messages'), {
        text: firstMessage,
        role: 'user',
        timestamp: Timestamp.now(),
    });

    // 4. Update the message with its own ID.
    await updateDoc(messageRef, { id: messageRef.id });

    // 5. Return the new session ID.
    return sessionRef.id;
}

// Business Profile - Client-side save
export async function setBusinessProfile(userId: string, profile: Partial<Omit<BusinessProfile, 'uid' | 'createdAt' | 'aiSummary'>>) {
    const db = getDb();
    const profileRef = doc(db, 'businessProfiles', userId);
    
    // Check if document exists to determine if we should set createdAt
    const docSnap = await getDoc(profileRef);
    
    const dataToSet = {
        ...profile,
        uid: userId,
        updatedAt: serverTimestamp(),
    };

    if (!docSnap.exists()) {
        // @ts-ignore
        dataToSet.createdAt = serverTimestamp();
    }
    
    await setDoc(profileRef, dataToSet, { merge: true });
}

export async function getBusinessProfile(userId: string): Promise<BusinessProfile | null> {
    const db = getDb();
    const profileSnap = await getDoc(doc(db, 'businessProfiles', userId));
    if (!profileSnap.exists()) return null;
    return profileSnap.data() as BusinessProfile;
}

export async function generateBusinessProfileSummary(userId: string, businessProfileData: Omit<BusinessProfile, 'createdAt' | 'uid' | 'aiSummary'>) {
    if (!userId) {
        throw new Error("User not authenticated");
    }
    
    const summary = await summarizeBusinessProfile({
        userId: userId,
        businessProfile: businessProfileData,
    });
    
    const db = getDb();
    const profileRef = doc(db, 'businessProfiles', userId);
    await setDoc(profileRef, { aiSummary: summary.ai_summary }, { merge: true });

    return summary;
}

// Sessions & Messages
export async function getSession(userId: string, sessionId: string): Promise<Session | null> {
    const db = getDb();
    const sessionSnap = await getDoc(doc(db, 'users', userId, 'sessions', sessionId));
    if (!sessionSnap.exists()) return null;

    const messagesSnap = await getDocs(query(collection(db, 'users', userId, 'sessions', sessionId, 'messages'), orderBy('timestamp', 'asc')));
    const messages = messagesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message));

    return { ...sessionSnap.data(), messages } as Session;
}

export async function addMessageToSession(userId: string, sessionId: string, message: Omit<Message, 'id' | 'timestamp'>): Promise<string> {
  const db = getDb();
  const messagesCol = collection(db, `users/${userId}/sessions/${sessionId}/messages`);
  const docRef = await addDoc(messagesCol, {
    ...message,
    timestamp: Timestamp.now(),
  });
  // Update the message with its own ID
  await updateDoc(docRef, { id: docRef.id });
  return docRef.id;
}

export async function updateMessageInSession(userId: string, sessionId: string, messageId: string, data: Partial<Message>) {
  const db = getDb();
  const messageRef = doc(db, `users/${userId}/sessions/${sessionId}/messages`, messageId);
  await updateDoc(messageRef, data);
}

export async function giveFeedback(userId: string, sessionId: string, messageId: string, feedback: 1 | -1) {
    if (!userId) {
        throw new Error("User not authenticated");
    }

    await updateMessageInSession(userId, sessionId, messageId, { feedback });
    
    return { success: true };
}


export async function updateSessionSummary(userId: string, sessionId: string, summary: string) {
    const db = getDb();
    const sessionRef = doc(db, `users/${userId}/sessions`, sessionId);
    await updateDoc(sessionRef, { summary });
}
