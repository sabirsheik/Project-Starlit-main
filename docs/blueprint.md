# **App Name**: AI Coaching Companion

## Core Features:

- AI Coaching Chat: Chat interface for interacting with the AI coach, providing personalized guidance and support. The LLM should use its tool for persistence to retain context from previous chats.
- Session Saving: Save each coaching session to Firestore under `/sessions/{userId}` to preserve conversation history.
- Goal Management: Allow users to set, edit, and track progress towards personal goals. Data stored in Firestore under `/users/{userId}/goals`.
- User Authentication: Secure user authentication using Firebase Auth, supporting email/password and Google login.
- Profile Management: Settings page to manage profile details (name, photo, bio) with secure storage of profile photos in Firebase Storage.
- Personalized Feedback: AI tool should use user data (goals, session history) to provide tailored advice and encouragement.
- Speech Input: Allow for voice input using a mic icon in the chat UI

## Style Guidelines:

- Primary color: Lavender (#E6E6FA) for a calming and supportive feel.
- Background color: Light gray (#F0F0F0) for a modern, minimalist aesthetic.
- Accent color: Peach (#FFDAB9) for highlights and calls to action, providing warmth and encouragement.
- Font: 'Inter' (sans-serif) for a clean, modern, and readable user interface.
- Card-based layout with rounded corners (2xl) and subtle shadows for a premium and modern look. Use glassmorphism for modals to create a layered effect.
- Simple, line-based icons for navigation and actions, maintaining a minimalist design.
- Smooth fade-in animations (Framer Motion style) for transitions and interactions, enhancing the user experience.