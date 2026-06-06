import {
  collection,
  doc,
  onSnapshot,
  addDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  getDocs,
  updateDoc,
  increment,
} from "firebase/firestore";
import { db } from "../firebase";

const EQUIPMENT_COL = "equipment";

// Écoute temps réel de tout le matériel, trié par nom
export function subscribeToEquipment(callback) {
  const q = query(collection(db, EQUIPMENT_COL), orderBy("name", "asc"));
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    callback(items);
  });
}

// Ajouter un équipement ou incrémenter sa quantité s'il existe déjà
export async function addEquipment(name) {
  const normalized = name.trim().toLowerCase();
  const q = query(
    collection(db, EQUIPMENT_COL),
    where("nameLower", "==", normalized)
  );
  const existing = await getDocs(q);

  if (!existing.empty) {
    const docRef = doc(db, EQUIPMENT_COL, existing.docs[0].id);
    return updateDoc(docRef, { quantity: increment(1) });
  }

  return addDoc(collection(db, EQUIPMENT_COL), {
    name: name.trim(),
    nameLower: normalized,
    quantity: 1,
    createdAt: new Date(),
  });
}

// Incrémenter la quantité d'un équipement existant (bouton +)
export async function incrementEquipment(id) {
  return updateDoc(doc(db, EQUIPMENT_COL, id), { quantity: increment(1) });
}

// Décrémenter la quantité — supprime le document si quantité tombe à 0
export async function decrementEquipment(id, currentQuantity) {
  if (currentQuantity <= 1) {
    return deleteDoc(doc(db, EQUIPMENT_COL, id));
  }
  return updateDoc(doc(db, EQUIPMENT_COL, id), { quantity: increment(-1) });
}