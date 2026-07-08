import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

let app: any = null;
let db: any = null;
let auth: any = null;
let storage: any = null;

const hasKeys = !!(firebaseConfig.apiKey && firebaseConfig.apiKey.trim() !== "");

if (hasKeys) {
  try {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    auth = getAuth(app);
    storage = getStorage(app);
    console.log("Firebase services initialized successfully.");
  } catch (error) {
    console.warn("Failed to initialize Firebase services, falling back to mock mode:", error);
  }
} else {
  console.warn("Firebase API key is missing. Initializing in offline demonstration mode.");
}

export { db, auth, storage };
export default app;
