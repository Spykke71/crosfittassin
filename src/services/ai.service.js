import { getDocs, collection } from "firebase/firestore";
import { db } from "../firebase";

// URL de la Firebase Function
const FUNCTION_URL = "https://generatewod-guxaxepc2q-uc.a.run.app";

// Récupère le matériel disponible depuis Firestore
async function fetchEquipment() {
  const snapshot = await getDocs(collection(db, "equipment"));
  return snapshot.docs.map((doc) => {
    const d = doc.data();
    return d.quantity > 1 ? `${d.name} (×${d.quantity})` : d.name;
  });
}

// Construit le prompt système selon le type de séance
function buildSystemPrompt(type, equipment) {
  const equipmentList =
    equipment.length > 0
      ? `Matériel disponible : ${equipment.join(", ")}.`
      : "Aucun matériel spécifique disponible (bodyweight uniquement).";

  const typeBlock =
    type === "Hyrox"
      ? `C'est une séance HYROX.
- L'entraînement principal doit durer entre 25 et 35 minutes.
- Oriente le contenu vers l'endurance fonctionnelle, la course et les exercices typiques Hyrox (ski erg, sled push/pull, burpee broad jump, wall balls, sandbag lunges, rowing, etc.).
- Il n'y a PAS de bloc Force / Skill dans une séance Hyrox.

Structure obligatoire (utilise exactement ces titres) :
🔥 ÉCHAUFFEMENT (8-10 min)
[contenu]

⚡ WOD PRINCIPAL (25-35 min)
[contenu avec durée totale estimée clairement indiquée]`
      : `C'est une séance CROSSFIT.
- Le WOD principal doit obligatoirement être au format AMRAP, For Time ou EMOM/E2MOM. Précise clairement le format choisi et la durée ou les rounds.
- Il n'y a pas de contrainte de durée minimale imposée sur le WOD.

Structure obligatoire (utilise exactement ces titres) :
🔥 ÉCHAUFFEMENT (8-10 min)
[contenu]

💪 FORCE / SKILL (10-15 min)
[contenu]

⚡ WOD PRINCIPAL
[contenu avec format AMRAP / For Time / EMOM / E2MOM clairement indiqué, durée ou rounds précisés]`;

  return `Tu es un coach CrossFit et Hyrox expert. Tu génères des séances d'entraînement structurées, claires et adaptées.

${typeBlock}

${equipmentList}

Réponds uniquement avec le contenu structuré. Liste uniquement les exercices, les charges, les répétitions et les durées. Ne donne aucune explication sur l'exécution des mouvements.`;
}

// Appel à la Firebase Function
async function callFunction(systemPrompt, userMessage) {
  const response = await fetch(FUNCTION_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ systemPrompt, userMessage }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Erreur serveur");
  }

  const data = await response.json();
  return data.content;
}

// Génère un nouveau WOD
export async function generateWOD(type, objectives) {
  const equipment = await fetchEquipment();
  const systemPrompt = buildSystemPrompt(type, equipment);
  const userMessage = `Génère une séance complète avec ces objectifs : ${objectives}`;
  return callFunction(systemPrompt, userMessage);
}

// Améliore un WOD existant
export async function improveWOD(type, existingWOD, instructions) {
  const equipment = await fetchEquipment();
  const systemPrompt = buildSystemPrompt(type, equipment);
  const userMessage = `Voici le WOD existant :\n\n${existingWOD}\n\nInstructions d'amélioration : ${instructions}\n\nRetourne la séance complète améliorée en respectant la même structure.`;
  return callFunction(systemPrompt, userMessage);
}