import { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  setPersistence,
  browserSessionPersistence,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";

const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [role, setRole] = useState("visitor"); // "visitor" | "coach" | "admin"
  const [loading, setLoading] = useState(true);

  // Désactive la persistance → session uniquement (US-03)
  useEffect(() => {
    setPersistence(auth, browserSessionPersistence).catch(console.error);
  }, []);

  // Écoute les changements d'état de connexion
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);

      if (user) {
        // Récupère les rôles depuis Firestore (US-04)
        try {
          const adminsDoc = await getDoc(doc(db, "config", "admins"));
          if (adminsDoc.exists()) {
            const data = adminsDoc.data();
            const admins = data.admins || [];
            const coaches = data.coaches || [];
            const emails = data.emails || [];

            if (admins.includes(user.email)) {
              setRole("admin");
            } else if (coaches.includes(user.email) || emails.includes(user.email)) {
              setRole("coach");
            } else {
              setRole("visitor");
            }
          } else {
            setRole("visitor");
          }
        } catch {
          setRole("visitor");
        }
      } else {
        setRole("visitor");
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  async function register(email, password) {
    return createUserWithEmailAndPassword(auth, email, password);
  }

  async function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  async function logout() {
    return signOut(auth);
  }

  const value = {
    currentUser,
    role,
    isCoach: role === "coach" || role === "admin",
    isAdmin: role === "admin",
    register,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}


