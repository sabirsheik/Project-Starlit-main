
import { initializeApp, getApps, App, cert } from 'firebase-admin/app';

// IMPORTANT: Do not modify this file.
// This is a placeholder for the Firebase Admin SDK initialization.
// In a real Firebase Studio environment, the service account credentials
// would be injected securely at build time.

const serviceAccount = {
  // This is intentionally left empty.
  // The build process will populate this.
};

export function initializeAdminApp(): App {
  const apps = getApps();
  if (apps.length > 0) {
    return apps[0]!;
  }
  
  // This is a simplified check. A real environment would have a more robust way
  // to handle service account credentials.
  const hasServiceAccount = Object.keys(serviceAccount).length > 0;

  if (hasServiceAccount) {
    return initializeApp({
      credential: cert(serviceAccount),
    });
  }

  // Fallback for environments where GOOGLE_APPLICATION_CREDENTIALS might be set
  return initializeApp();
}
