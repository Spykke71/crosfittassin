import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCnqB-xdIfa0gzcqiIqp1h71e8kRKuixQc",
  authDomain: "crosfittassin.firebaseapp.com",
  projectId: "crosfittassin",
  storageBucket: "crosfittassin.firebasestorage.app",
  messagingSenderId: "916006815499",
  appId: "1:916006815499:web:a40e3780e5c0f5d67a840e",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);