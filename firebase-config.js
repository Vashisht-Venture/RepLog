// ============================================================================
// RepLog — Firebase Configuration
// ============================================================================
// Replace the placeholder values below with your Firebase project's web app
// config from: Firebase Console -> Project Settings -> Your Apps -> Web App
//
// Until you paste your real credentials, RepLog automatically runs in
// Local / Guest Mode using browser localStorage so you can test immediately.
// ============================================================================

export const firebaseConfig = {
  apiKey: "AIzaSyDy-aHWnFQmDH7jmCWvk3mLccOBLKYhltA",
  authDomain: "replog-app-7ae84.firebaseapp.com",
  projectId: "replog-app-7ae84",
  storageBucket: "replog-app-7ae84.firebasestorage.app",
  messagingSenderId: "501047700236",
  appId: "1:501047700236:web:87c9fde365af00fd53b729"
};

export function isFirebaseConfigured() {
  return (
    firebaseConfig.apiKey &&
    firebaseConfig.apiKey !== "YOUR_API_KEY" &&
    firebaseConfig.projectId &&
    firebaseConfig.projectId !== "YOUR_PROJECT_ID"
  );
}
