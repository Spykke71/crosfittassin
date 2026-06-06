const { onRequest } = require("firebase-functions/v2/https");
const logger = require("firebase-functions/logger");

exports.generateWOD = onRequest(
  {
    cors: ["http://localhost:5173", "https://crosfittassin.web.app"],
  },
  async (req, res) => {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed" });
    }

    const { systemPrompt, userMessage } = req.body;

    if (!systemPrompt || !userMessage) {
      return res.status(400).json({ error: "Missing parameters" });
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
        return res.status(500).json({ error: "Anthropic API error" });
      }

      const data = await response.json();
      return res.status(200).json({ content: data.content[0].text });
    } catch (err) {
      logger.error("Function error:", err);
      return res.status(500).json({ error: "Internal server error" });
    }
  }
);