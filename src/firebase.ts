import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  projectId: "smooth-baton-t67s8",
  appId: "1:739679810143:web:84a738959685542926a1ea",
  apiKey: "AIzaSyD27x4uFmXGvceSldiYr8VGoGlNTMdMKyQ",
  authDomain: "smooth-baton-t67s8.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-killzoneesports-747f3793-83aa-4831-9947-2e9d62d71d30",
  storageBucket: "smooth-baton-t67s8.firebasestorage.app",
  messagingSenderId: "739679810143",
  measurementId: ""
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
