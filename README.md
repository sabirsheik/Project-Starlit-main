# AI Coaching Companion - Project Overview

This is a Next.js application designed to act as a personal AI-powered coach for entrepreneurs, educators, and creators. It leverages Firebase for backend services and Google's Genkit for its generative AI capabilities.

## Core Technologies

- **Framework**: [Next.js](https://nextjs.org/) (with App Router)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) with [ShadCN UI](https://ui.shadcn.com/) for components.
- **Backend & Database**: [Firebase](https://firebase.google.com/) (Authentication, Firestore, Admin SDK).
- **AI Integration**: [Genkit](https://firebase.google.com/docs/genkit) for creating and managing AI flows.
- **Form Management**: [React Hook Form](https://react-hook-form.com/) with [Zod](https://zod.dev/) for validation.
- **Language**: [TypeScript](https://www.typescriptlang.org/).

---

## Key Features

### 1. Authentication
- **Providers**: Users can sign up and log in using either **Email/Password** or their **Google account**.
- **User Profile Creation**: Upon first sign-up or sign-in, a user document is automatically created in the `users` collection in Firestore. This is crucial for linking all their data and satisfying security rules.

### 2. Dashboard
A centralized hub for all user activities, split into several key sections:
- **My Sessions**: Start new coaching conversations or review past ones.
- **Goals**: Set, track, and manage personal and professional goals. Progress can be updated as you work towards them.
- **Business Profile**: A detailed form where users can input information about their business. This data is used by the AI to provide highly tailored advice.
- **Settings**: Update your user profile, including display name, bio, and avatar.

### 3. AI Coaching Chat (`/dashboard/session/[id]`)
- **Personalized Responses**: The core of the application. The AI coach is not just a generic chatbot. It uses Genkit **Tools** to fetch your specific user profile, business details, goals, and session history from Firestore *before* generating a response.
- **Context-Aware**: The AI maintains context within a session and avoids asking for information it already has access to via its tools.
- **Feedback Mechanism**: Users can give a "thumbs up" or "thumbs down" on the AI's responses, which can be used to further fine-tune the model.

### 4. Business Profile & AI Summary (`/dashboard/business-profile`)
- **Data Collection**: A multi-field form captures key business details like industry, target audience, core offer, and challenges.
- **AI-Powered Analysis**: After submitting the form, a Genkit flow (`summarizeBusinessProfile`) is triggered. This flow analyzes the form data and generates a structured "AI Summary" which includes:
    - A quick business snapshot.
    - A one-line value proposition.
    - Ideal audience personas.
    - Key differentiators.
    - Suggested offers and brand voice.
- **Server-Side Saving**: The form data and the generated AI summary are saved together to the `businessProfiles` collection in Firestore via a secure Next.js Server Action.

---

## Firebase & Data Structure

The application relies heavily on Firestore for data storage.

### Security Rules (`firestore.rules`)
- **Ownership-Based Access**: The rules are configured to ensure users can only read and write their own data. For example, a user can only access documents where the document ID matches their own `request.auth.uid`. This is why creating the user profile document on sign-up is critical.

### Database Collections:
- `/users/{userId}`: Stores the main `UserProfile` (name, email, photoURL).
    - `/users/{userId}/sessions/{sessionId}`: Contains metadata for each chat session.
        - `/users/{userId}/sessions/{sessionId}/messages/{messageId}`: A sub-collection storing every message from a chat.
    - `/users/{userId}/goals/{goalId}`: Stores user-defined goals.
- `/businessProfiles/{userId}`: A separate top-level collection to store the detailed `BusinessProfile` and its `aiSummary`.

---

## Genkit AI Flows (`src/ai/flows/`)

- **`ai-coach-personalized-responses`**: The main chat flow. It uses the `user-memory` tools to gather context before answering a user's message.
- **`summarize-business-profile`**: Analyzes business form data and returns a structured JSON summary.
- **`ai-coach-session-summary`**: A utility flow to summarize long conversations, which is triggered periodically during a chat.

### Genkit Tools (`src/ai/tools/`)
- **`user-memory.ts`**: Defines several tools that the AI can choose to use. Each tool is a function that fetches specific data from Firestore (e.g., `getUserProfileTool`, `getBusinessProfileTool`). This allows the AI to be proactive in gathering information to form a better response.
