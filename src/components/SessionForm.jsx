import { useState, useEffect } from "react";
import { Timestamp } from "firebase/firestore";
import AIGenerator from "./AIGenerator";

const SESSION_TYPES = ["CrossFit", "Hyrox"];

function toInputDate(date) {
  return date.toISOString().split("T")[0];
}

function timestampToInputDate(ts) {
  if (!ts) return "";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return toInputDate(d);
}

function timestampToInputTime(ts) {
  if (!ts) return "";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toTimeString().slice(0, 5);
}

export default function SessionForm({ session, onSubmit, onCancel }) {
  const isEdit = Boolean(session);
  const today = new Date();
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + 21);

  const [form, setForm] = useState({
    type: "CrossFit",
    title: "",
    date: toInputDate(today),
    time: "09:00",
    maxPlaces: 12,
    content: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showAI, setShowAI] = useState(false);
  // "generate" = nouveau WOD | "improve" = améliorer existant
  const [aiMode, setAiMode] = useState("generate");

  useEffect(() => {
    if (session) {
      setForm({
        type: session.type || "CrossFit",
        title: session.title || "",
        date: timestampToInputDate(session.date),
        time: timestampToInputTime(session.date),
        maxPlaces: session.maxPlaces || 12,
        content: session.content || "",
      });
    }
  }, [session]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleOpenGenerate() {
    setAiMode("generate");
    setShowAI(true);
  }

  function handleOpenImprove() {
    setAiMode("improve");
    setShowAI(true);
  }

  // Injecte le contenu généré dans le champ WOD
  function handleAIValidate(content) {
    setForm((prev) => ({ ...prev, content }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const dateTime = new Date(`${form.date}T${form.time}:00`);
      const payload = {
        type: form.type,
        title: form.title.trim(),
        date: Timestamp.fromDate(dateTime),
        maxPlaces: Number(form.maxPlaces),
        content: form.content.trim(),
      };
      await onSubmit(payload);
    } catch (err) {
      setError("Une erreur est survenue. Réessaie.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const hasContent = form.content.trim().length > 0;

  return (
    <>
      <div style={styles.overlay}>
        <div style={styles.modal}>
          <div style={styles.modalHeader}>
            <h2 style={styles.modalTitle}>
              {isEdit ? "Modifier la séance" : "Nouvelle séance"}
            </h2>
            <button onClick={onCancel} style={styles.closeBtn}>✕</button>
          </div>

          <form onSubmit={handleSubmit} style={styles.form}>
            {error && <div style={styles.errorBox}>{error}</div>}

            {/* Type */}
            <div style={styles.field}>
              <label style={styles.label}>Type de séance</label>
              <div style={styles.typeRow}>
                {SESSION_TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, type: t }))}
                    style={{
                      ...styles.typeBtn,
                      ...(form.type === t ? styles.typeBtnActive : {}),
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Titre */}
            <div style={styles.field}>
              <label style={styles.label}>Titre de la séance</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Ex: WOD Hero — Murph"
                required
                style={styles.input}
              />
            </div>

            {/* Date + Heure */}
            <div style={styles.row}>
              <div style={{ ...styles.field, flex: 1 }}>
                <label style={styles.label}>Date</label>
                <input
                  type="date"
                  name="date"
                  value={form.date}
                  min={toInputDate(today)}
                  max={toInputDate(maxDate)}
                  onChange={handleChange}
                  required
                  style={styles.input}
                />
              </div>
              <div style={{ ...styles.field, width: "110px" }}>
                <label style={styles.label}>Heure</label>
                <input
                  type="time"
                  name="time"
                  value={form.time}
                  onChange={handleChange}
                  required
                  style={styles.input}
                />
              </div>
            </div>

            {/* Places max */}
            <div style={styles.field}>
              <label style={styles.label}>Places max</label>
              <input
                type="number"
                name="maxPlaces"
                value={form.maxPlaces}
                min={1}
                max={50}
                onChange={handleChange}
                required
                style={{ ...styles.input, width: "100px" }}
              />
            </div>

            {/* Contenu WOD */}
            <div style={styles.field}>
              <div style={styles.contentHeader}>
                <label style={styles.label}>Contenu de la séance</label>
                {/* Boutons IA */}
                <div style={styles.aiBtns}>
                  {hasContent && (
                    <button
                      type="button"
                      onClick={handleOpenImprove}
                      style={styles.aiImproveBtn}
                    >
                      ✨ Améliorer
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleOpenGenerate}
                    style={styles.aiGenerateBtn}
                  >
                    ✨ {hasContent ? "Regénérer" : "Générer avec l'IA"}
                  </button>
                </div>
              </div>
              <textarea
                name="content"
                value={form.content}
                onChange={handleChange}
                placeholder="Décris le WOD, ou utilise l'IA pour générer le contenu…"
                rows={6}
                style={{ ...styles.input, resize: "vertical", lineHeight: "1.5" }}
              />
            </div>

            {/* Actions */}
            <div style={styles.actions}>
              <button type="button" onClick={onCancel} style={styles.cancelBtn}>
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading}
                style={{ ...styles.submitBtn, opacity: loading ? 0.7 : 1 }}
              >
                {loading
                  ? "Enregistrement…"
                  : isEdit
                  ? "Enregistrer les modifications"
                  : "Créer la séance"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Panneau IA — s'ouvre par dessus le formulaire */}
      {showAI && (
        <AIGenerator
          type={form.type}
          existingWOD={aiMode === "improve" ? form.content : ""}
          onValidate={handleAIValidate}
          onClose={() => setShowAI(false)}
        />
      )}
    </>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.7)",
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "center",
    zIndex: 100,
  },
  modal: {
    background: "#1a1a1a",
    border: "1px solid #2a2a2a",
    borderRadius: "16px 16px 0 0",
    width: "100%",
    maxWidth: "480px",
    maxHeight: "92dvh",
    overflowY: "auto",
    padding: "1.25rem 1rem 2rem",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1.25rem",
  },
  modalTitle: {
    color: "#fff",
    fontSize: "1.1rem",
    fontWeight: "700",
    margin: 0,
  },
  closeBtn: {
    background: "transparent",
    border: "none",
    color: "#888",
    fontSize: "1.1rem",
    cursor: "pointer",
    padding: "0.25rem",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  },
  errorBox: {
    background: "#2d1414",
    border: "1px solid #5a2a2a",
    color: "#f87171",
    borderRadius: "8px",
    padding: "0.75rem",
    fontSize: "0.875rem",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "0.4rem",
  },
  contentHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "0.4rem",
  },
  aiBtns: {
    display: "flex",
    gap: "0.4rem",
  },
  aiGenerateBtn: {
    background: "linear-gradient(135deg, #f97316, #ec4899)",
    border: "none",
    borderRadius: "6px",
    color: "#fff",
    fontSize: "0.75rem",
    fontWeight: "700",
    padding: "0.3rem 0.65rem",
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  aiImproveBtn: {
    background: "transparent",
    border: "1px solid #ec4899",
    borderRadius: "6px",
    color: "#ec4899",
    fontSize: "0.75rem",
    fontWeight: "700",
    padding: "0.3rem 0.65rem",
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  label: {
    color: "#aaa",
    fontSize: "0.82rem",
    fontWeight: "500",
  },
  input: {
    background: "#111",
    border: "1px solid #333",
    borderRadius: "8px",
    color: "#fff",
    fontSize: "0.95rem",
    padding: "0.65rem 0.875rem",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
    fontFamily: "inherit",
  },
  row: {
    display: "flex",
    gap: "0.75rem",
    alignItems: "flex-start",
  },
  typeRow: {
    display: "flex",
    gap: "0.5rem",
  },
  typeBtn: {
    background: "#111",
    border: "1px solid #333",
    borderRadius: "8px",
    color: "#888",
    fontSize: "0.9rem",
    fontWeight: "600",
    padding: "0.5rem 1.25rem",
    cursor: "pointer",
  },
  typeBtnActive: {
    background: "#f97316",
    border: "1px solid #f97316",
    color: "#fff",
  },
  actions: {
    display: "flex",
    gap: "0.75rem",
    marginTop: "0.5rem",
  },
  cancelBtn: {
    flex: 1,
    background: "transparent",
    border: "1px solid #444",
    borderRadius: "8px",
    color: "#aaa",
    fontSize: "0.9rem",
    padding: "0.75rem",
    cursor: "pointer",
  },
  submitBtn: {
    flex: 2,
    background: "#f97316",
    border: "none",
    borderRadius: "8px",
    color: "#fff",
    fontSize: "0.9rem",
    fontWeight: "700",
    padding: "0.75rem",
    cursor: "pointer",
  },
};