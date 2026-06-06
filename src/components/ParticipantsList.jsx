import { useState } from "react";
import { joinSession, removeParticipantByEmail } from "../services/sessions.service";
import { useAuth } from "../contexts/AuthContext";

export default function ParticipantsList({ session }) {
  const { isCoach } = useAuth();
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [adding, setAdding] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const participants = session.participants || [];
  const isFull = participants.length >= session.maxPlaces;

  async function handleAdd(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    setAdding(true);
    try {
      await joinSession(session.id, {
        name: newName.trim(),
        email: newEmail.trim() || `manual_${Date.now()}@coach`,
        addedByCoach: true,
      });
      setNewName("");
      setNewEmail("");
      setShowForm(false);
    } catch (err) {
      console.error(err);
    } finally {
      setAdding(false);
    }
  }

  async function handleRemove(email) {
    if (!window.confirm("Supprimer ce participant ?")) return;
    try {
      await removeParticipantByEmail(session.id, participants, email);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.title}>
          Inscrits ({participants.length}/{session.maxPlaces})
        </span>
        {isCoach && !isFull && (
          <button
            onClick={() => setShowForm((v) => !v)}
            style={styles.addBtn}
          >
            {showForm ? "Annuler" : "+ Ajouter"}
          </button>
        )}
      </div>

      {/* Formulaire ajout manuel coach */}
      {isCoach && showForm && (
        <form onSubmit={handleAdd} style={styles.addForm}>
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Prénom *"
            required
            style={styles.addInput}
          />
          <input
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="Email (optionnel)"
            style={styles.addInput}
          />
          <button type="submit" disabled={adding} style={styles.addSubmit}>
            {adding ? "…" : "Ajouter"}
          </button>
        </form>
      )}

      {/* Liste */}
      {participants.length === 0 ? (
        <p style={styles.empty}>Aucun inscrit pour l'instant</p>
      ) : (
        <ul style={styles.list}>
          {participants.map((p, i) => (
            <li key={p.email + i} style={styles.listItem}>
              <div style={styles.avatar}>
                {(p.name || p.email || "?")[0].toUpperCase()}
              </div>
              <span style={styles.name}>{p.name || p.email}</span>
              {p.addedByCoach && (
                <span style={styles.coachBadge}>coach</span>
              )}
              {isCoach && (
                <button
                  onClick={() => handleRemove(p.email)}
                  style={styles.removeBtn}
                  title="Supprimer"
                >
                  ✕
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const styles = {
  container: {
    marginTop: "0.75rem",
    background: "#111",
    borderRadius: "10px",
    padding: "0.75rem",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "0.5rem",
  },
  title: {
    color: "#aaa",
    fontSize: "0.8rem",
    fontWeight: "600",
  },
  addBtn: {
    background: "transparent",
    border: "1px solid #444",
    borderRadius: "6px",
    color: "#aaa",
    fontSize: "0.75rem",
    padding: "0.2rem 0.6rem",
    cursor: "pointer",
  },
  addForm: {
    display: "flex",
    flexDirection: "column",
    gap: "0.4rem",
    marginBottom: "0.75rem",
  },
  addInput: {
    background: "#1a1a1a",
    border: "1px solid #333",
    borderRadius: "6px",
    color: "#fff",
    fontSize: "0.85rem",
    padding: "0.5rem 0.75rem",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
  },
  addSubmit: {
    background: "#f97316",
    border: "none",
    borderRadius: "6px",
    color: "#fff",
    fontSize: "0.85rem",
    fontWeight: "700",
    padding: "0.5rem",
    cursor: "pointer",
  },
  empty: {
    color: "#555",
    fontSize: "0.8rem",
    margin: 0,
  },
  list: {
    listStyle: "none",
    padding: 0,
    margin: 0,
    display: "flex",
    flexDirection: "column",
    gap: "0.4rem",
  },
  listItem: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  },
  avatar: {
    width: "26px",
    height: "26px",
    borderRadius: "50%",
    background: "#2a2a2a",
    color: "#f97316",
    fontSize: "0.75rem",
    fontWeight: "700",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  name: {
    color: "#ddd",
    fontSize: "0.85rem",
    flex: 1,
  },
  coachBadge: {
    background: "#1a2a3a",
    color: "#60a5fa",
    fontSize: "0.65rem",
    padding: "0.1rem 0.4rem",
    borderRadius: "4px",
  },
  removeBtn: {
    background: "transparent",
    border: "none",
    color: "#555",
    fontSize: "0.75rem",
    cursor: "pointer",
    padding: "0.2rem",
    lineHeight: 1,
  },
};