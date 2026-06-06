import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  Timestamp,
  arrayUnion,
  arrayRemove,
} from "firebase/firestore";
import { db } from "../firebase";

const SESSIONS_COL = "sessions";

// Retourne les bornes de date : aujourd'hui → +3 semaines
function getDateBounds() {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const end = new Date(now);
  end.setDate(end.getDate() + 21);
  return {
    start: Timestamp.fromDate(now),
    end: Timestamp.fromDate(end),
  };
}

// Requête temps réel sur les 3 prochaines semaines
export function buildSessionsQuery() {
  const { start, end } = getDateBounds();
  return query(
    collection(db, SESSIONS_COL),
    where("date", ">=", start),
    where("date", "<=", end),
    orderBy("date", "asc")
  );
}

// Créer une séance
export async function createSession(data) {
  return addDoc(collection(db, SESSIONS_COL), {
    ...data,
    participants: [],
    createdAt: Timestamp.now(),
  });
}

// Modifier une séance
export async function updateSession(id, data) {
  return updateDoc(doc(db, SESSIONS_COL, id), {
    ...data,
    updatedAt: Timestamp.now(),
  });
}

// Supprimer une séance
export async function deleteSession(id) {
  return deleteDoc(doc(db, SESSIONS_COL, id));
}

// S'inscrire à une séance
export async function joinSession(sessionId, participant) {
  return updateDoc(doc(db, SESSIONS_COL, sessionId), {
    participants: arrayUnion(participant),
  });
}

// Se désinscrire d'une séance
export async function leaveSession(sessionId, participant) {
  return updateDoc(doc(db, SESSIONS_COL, sessionId), {
    participants: arrayRemove(participant),
  });
}

// Supprimer un participant par email (usage coach)
export async function removeParticipantByEmail(sessionId, participants, email) {
  const updated = participants.filter((p) => p.email !== email);
  return updateDoc(doc(db, SESSIONS_COL, sessionId), { participants: updated });
}