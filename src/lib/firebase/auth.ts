import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { initializeFirebase } from "@/firebase";
import type { UserProfile } from "@/lib/types";

// This file should only contain client-side auth logic

async function handleNewUser(user: any) {
  const { firestore } = initializeFirebase();
  const userRef = doc(firestore, "users", user.uid);
  
  const newUserProfile: UserProfile = {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
  };

  // Use setDoc with merge:true to create or update the user document.
  // This handles both new sign-ups and first-time Google sign-ins for existing accounts.
  await setDoc(userRef, newUserProfile, { merge: true });
}

export async function signUpWithEmail(name: string, email: string, password: string) {
  const { auth } = initializeFirebase();
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    const user = result.user;
    await updateProfile(user, { displayName: name });
    await handleNewUser({ ...user, displayName: name });
    return { user };
  } catch (error) {
    return { error };
  }
}

export async function signInWithEmail(email: string, password: string) {
  const { auth } = initializeFirebase();
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    return { user: result.user };
  } catch (error) {
    return { error };
  }
}

export async function signInWithGoogle() {
  const { auth } = initializeFirebase();
  const googleProvider = new GoogleAuthProvider();
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    // On first sign-in, create their user profile document
    await handleNewUser(user);
    return { user };
  } catch (error) {
    return { error };
  }
}

export async function signOutUser() {
  const { auth } = initializeFirebase();
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Error signing out:", error);
  }
}
