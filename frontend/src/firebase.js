// Firebase setup for authentication (clean version)

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Your Firebase config (same as yours)
const firebaseConfig = {
  apiKey: "AIzaSyCi5dwfUoLRPSJZc_8Bw8eXfz9pWA10tLo",
  authDomain: "civiclens-547b8.firebaseapp.com",
  projectId: "civiclens-547b8",
  storageBucket: "civiclens-547b8.firebasestorage.app",
  messagingSenderId: "613254239988",
  appId: "1:613254239988:web:9ab88071cc2a53e06df0a1",
  measurementId: "G-8JRQLZQQP8"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// ✅ THIS IS WHAT YOU NEED
export const auth = getAuth(app);