import { useState, useEffect } from "react";
import { onSnapshot } from "firebase/firestore";
import { buildSessionsQuery } from "../services/sessions.service";

export function useSessions() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const q = buildSessionsQuery();

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setSessions(data);
        setLoading(false);
      },
      (err) => {
        console.error("Firestore error:", err);
        setError("Impossible de charger les séances.");
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  return { sessions, loading, error };
}