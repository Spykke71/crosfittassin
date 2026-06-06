import { useState } from "react";
import { generateWOD, improveWOD } from "../services/ai.service";

export default function AIGenerator({ type, existingWOD, onValidate, onClose }) {
  const isImproveMode = Boolean(existingWOD && existingWOD.trim().length > 0);

  const [prompt, setPrompt] = useState("");
  const [generatedContent, setGeneratedContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleGenerate() {
    if (!prompt.trim()) return;
    setLoading(true);
    setError("");
    setGeneratedContent("");

    try {
      const result = isImproveMode
        ? await improveWOD(type, existingWOD, prompt)
        : await generateWOD(type, prompt);
      setGeneratedContent(result);
    } catch (err) {
      console.error(err);
      setError("Erreur lors de la génération. Vérifie ta connexion et réessaie.");
    } finally {
      setLoading(false);
    }
  }

  function handleValidate() {
    onValidate(generatedContent);
    onClose();
  }

  function handleReject() {
    setGeneratedContent("");
    setPrompt("");
  }

  return (
    <div style={styles.overlay}>
      <div style={styles.panel}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <span style={styles.aiIcon}>✨</span>
            <div>
              <div style={styles.title}>
                {isImproveMode ? "Améliorer avec l'IA" : "Générer avec l'IA"}
              </div>
              <div style={styles.subtitle}>Séance {type}</div>
            </div>
          </div>
          <button onClick={onClose} style={styles.closeBtn}>✕</button>
        </div>

        <div style={styles.body}>
          {/* Prompt utilisateur */}
          {!generatedContent && (
            <>
              <div style={styles.field}>
                <label style={styles.label}>
                  {isImproveMode
                    ? "Instructions d'amélioration"
                    : "Objectifs de la séance"}
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={
                    isImproveMode
                      ? "Ex : rends le plus intense, adapte pour débutants, remplace les barbell par des kettlebell…"
                      : "Ex : focus jambes, niveau intermédiaire, cardio intense…"
                  }
                  rows={3}
                  style={styles.textarea}
                  disabled={loading}
                />
              </div>

              {/* WOD existant en mode amélioration */}
              {isImproveMode && (
                <div style={styles.existingWOD}>
                  <div style={styles.existingLabel}>WOD actuel</div>
                  <pre style={styles.existingContent}>{existingWOD}</pre>
                </div>
              )}

              {error && <div style={styles.errorBox}>{error}</div>}

              <button
                onClick={handleGenerate}
                disabled={loading || !prompt.trim()}
                style={{
                  ...styles.generateBtn,
                  opacity: loading || !prompt.trim() ? 0.5 : 1,
                  cursor: loading || !prompt.trim() ? "not-allowed" : "pointer",
                }}
              >
                {loading ? (
                  <span style={styles.loadingRow}>
                    <span style={styles.spinner} />
                    Génération en cours…
                  </span>
                ) : (
                  `✨ ${isImproveMode ? "Améliorer" : "Générer"} la séance`
                )}
              </button>
            </>
          )}

          {/* Prévisualisation du contenu généré */}
          {generatedContent && (
            <>
              <div style={styles.previewBox}>
                <div style={styles.previewLabel}>Contenu généré</div>
                <pre style={styles.previewContent}>{generatedContent}</pre>
              </div>

              <div style={styles.previewActions}>
                <button onClick={handleReject} style={styles.rejectBtn}>
                  ✕ Rejeter — Réessayer
                </button>
                <button onClick={handleValidate} style={styles.validateBtn}>
                  ✓ Utiliser ce contenu
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.8)",
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "center",
    zIndex: 200,
  },
  panel: {
    background: "#1a1a1a",
    border: "1px solid #2a2a2a",
    borderRadius: "16px 16px 0 0",
    width: "100%",
    maxWidth: "480px",
    maxHeight: "90dvh",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "1.125rem 1rem 0.875rem",
    borderBottom: "1px solid #2a2a2a",
    position: "sticky",
    top: 0,
    background: "#1a1a1a",
    zIndex: 1,
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "0.625rem",
  },
  aiIcon: {
    fontSize: "1.5rem",
  },
  title: {
    color: "#fff",
    fontWeight: "700",
    fontSize: "1rem",
  },
  subtitle: {
    color: "#888",
    fontSize: "0.78rem",
    marginTop: "1px",
  },
  closeBtn: {
    background: "transparent",
    border: "none",
    color: "#888",
    fontSize: "1rem",
    cursor: "pointer",
    padding: "0.25rem",
  },
  body: {
    padding: "1rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.875rem",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "0.4rem",
  },
  label: {
    color: "#aaa",
    fontSize: "0.82rem",
    fontWeight: "500",
  },
  textarea: {
    background: "#111",
    border: "1px solid #333",
    borderRadius: "8px",
    color: "#fff",
    fontSize: "0.9rem",
    padding: "0.7rem 0.875rem",
    outline: "none",
    resize: "vertical",
    lineHeight: "1.5",
    fontFamily: "inherit",
    width: "100%",
    boxSizing: "border-box",
  },
  existingWOD: {
    background: "#111",
    border: "1px solid #2a2a2a",
    borderRadius: "8px",
    padding: "0.75rem",
    maxHeight: "150px",
    overflowY: "auto",
  },
  existingLabel: {
    color: "#555",
    fontSize: "0.75rem",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    marginBottom: "0.4rem",
  },
  existingContent: {
    color: "#666",
    fontSize: "0.8rem",
    lineHeight: "1.5",
    margin: 0,
    whiteSpace: "pre-wrap",
    fontFamily: "inherit",
  },
  errorBox: {
    background: "#2d1414",
    border: "1px solid #5a2a2a",
    color: "#f87171",
    borderRadius: "8px",
    padding: "0.75rem",
    fontSize: "0.875rem",
  },
  generateBtn: {
    background: "linear-gradient(135deg, #f97316, #ec4899)",
    border: "none",
    borderRadius: "8px",
    color: "#fff",
    fontSize: "0.95rem",
    fontWeight: "700",
    padding: "0.875rem",
    width: "100%",
  },
  loadingRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.625rem",
  },
  spinner: {
    display: "inline-block",
    width: "16px",
    height: "16px",
    border: "2px solid rgba(255,255,255,0.3)",
    borderTop: "2px solid #fff",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  previewBox: {
    background: "#111",
    border: "1px solid #2a2a2a",
    borderRadius: "10px",
    padding: "1rem",
    maxHeight: "55dvh",
    overflowY: "auto",
  },
  previewLabel: {
    color: "#f97316",
    fontSize: "0.75rem",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    marginBottom: "0.75rem",
  },
  previewContent: {
    color: "#ddd",
    fontSize: "0.85rem",
    lineHeight: "1.7",
    margin: 0,
    whiteSpace: "pre-wrap",
    fontFamily: "inherit",
  },
  previewActions: {
    display: "flex",
    gap: "0.625rem",
  },
  rejectBtn: {
    flex: 1,
    background: "transparent",
    border: "1px solid #444",
    borderRadius: "8px",
    color: "#888",
    fontSize: "0.875rem",
    fontWeight: "600",
    padding: "0.75rem",
    cursor: "pointer",
  },
  validateBtn: {
    flex: 2,
    background: "#16a34a",
    border: "none",
    borderRadius: "8px",
    color: "#fff",
    fontSize: "0.875rem",
    fontWeight: "700",
    padding: "0.75rem",
    cursor: "pointer",
  },
};