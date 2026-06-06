const { onCall, HttpsError } = require("firebase-functions/v2/https");
const logger = require("firebase-functions/logger");
const admin = require("firebase-admin");

admin.initializeApp();

exports.generateWOD = onCall(
  { secrets: ["ANTHROPIC_API_KEY"] },
  async (request) => {
  // Vérifie que l'utilisateur est connecté
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Tu dois être connecté pour générer un WOD.");
  }

  const { systemPrompt, userMessage } = request.data;

  if (!systemPrompt || !userMessage) {
    throw new HttpsError("invalid-argument", "Paramètres manquants.");
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 600,
        system: systemPrompt,
        messages: [{ role: "user", content: userMessage }],
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      logger.error("Anthropic API error:", error);
      throw new HttpsError("internal", "Erreur API Anthropic.");
    }

    const data = await response.json();
    return { content: data.content[0].text };
  } catch (err) {
    logger.error("Function error:", err);
    throw new HttpsError("internal", "Erreur interne du serveur.");
  }
});