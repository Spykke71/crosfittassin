import { getDocs, collection } from "firebase/firestore";
import { db } from "../firebase";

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

  // Contraintes et structure spécifiques à chaque type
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

Réponds uniquement avec le contenu structuré. Liste uniquement les exercices et les répétitions. Maximum 75 mots.`;
}

// Génère un nouveau WOD
export async function generateWOD(type, objectives) {
  const equipment = await fetchEquipment();
  const systemPrompt = buildSystemPrompt(type, equipment);

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-5",
      max_tokens: 300,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: `Génère une séance complète avec ces objectifs : ${objectives}`,
        },
      ],
    }),
  });

  if (!response.ok) {
  const errorBody = await response.json();
  console.error("Détail erreur API:", errorBody);
  throw new Error(`Erreur API : ${response.status}`);
}
  const data = await response.json();
  return data.content[0].text;
}

// Améliore un WOD existant
export async function improveWOD(type, existingWOD, instructions) {
  const equipment = await fetchEquipment();
  const systemPrompt = buildSystemPrompt(type, equipment);

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-5",
      max_tokens: 300,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: `Voici le WOD existant :\n\n${existingWOD}\n\nInstructions d'amélioration : ${instructions}\n\nRetourne la séance complète améliorée en respectant la même structure. Ne liste que les exercies à réaliser, pas la manière de les exécuter. Maximum 75 mots`,
        },
      ],
    }),
  });

  if (!response.ok) throw new Error(`Erreur API : ${response.status}`);
  const data = await response.json();
  return data.content[0].text;
}