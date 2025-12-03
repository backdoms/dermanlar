
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCiezDEsuUMg-Osq__8ae_c2BExzOdFBBc",
  authDomain: "dermanlar-4cf47.firebaseapp.com",
  projectId: "dermanlar-4cf47",
  storageBucket: "dermanlar-4cf47.firebasestorage.app",
  messagingSenderId: "726064696406",
  appId: "1:726064696406:web:d18cb81ace8350cc74bff7",
  measurementId: "G-6GQ2YV7NZK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const db = getFirestore(app);
export const auth = getAuth(app);

export default app;
