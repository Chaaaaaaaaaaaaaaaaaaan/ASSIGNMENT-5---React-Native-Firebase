// firebaseConfig.js
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBnJ1VIW31VWYAZBCVWRZ_BNrql9yoSQlQ",
  authDomain: "to-do-app-26a8a.firebaseapp.com",
  projectId: "to-do-app-26a8a",
  storageBucket: "to-do-app-26a8a.firebasestorage.app",
  messagingSenderId: "528237299644",
  appId: "1:528237299644:web:9d46f44729ff5682744db9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Auth and Firestore
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;