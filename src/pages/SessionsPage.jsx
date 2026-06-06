import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useSessions } from "../hooks/useSessions";
import { createSession, updateSession } from "../services/sessions.service";
import Header from "../components/Header";
import SessionCard from "../components/SessionCard";
import SessionForm from "../components/SessionForm";

export default function SessionsPage() {
  const { isCoach } = useAuth();
  const { sessions, loading, error } = useSessions();
  const [showForm, setShowForm] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [toast, setToast] = useState(null);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  async function handleCreate(data) {
    await createSession(data);
    setShowForm(false);
    showToast("✅ Séance créée avec succès !");
  }

  async function handleEdit(data) {
    await updateSession(editingSession.id, data);
    setEditingSession(null);
    showToast("✅ Séance modifiée avec succès !");
  }

  function handleOpenEdit(session) {
    setEditingSession(session);
  }

  return (
    <div style={styles.page}>
      <Header />

      {toast && <div style={styles.globalToast}>{toast}</div>}

      <main style={styles.main}>
        <div style={styles.topBar}>
          <div>
            <h1 style={styles.pageTitle}>Séances à venir</h1>
            <p style={styles.pageSubtitle}>3 prochaines semaines</p>
          </div>
          {isCoach && (
            <button onClick={() => setShowForm(true)} style={styles.createBtn}>
              + Créer
            </button>
          )}
        </div>

        {loading && (
          <div style={styles.center}>
            <div style={styles.spinner} />
            <p style={styles.loadingText}>Chargement des séances…</p>
          </div>
        )}

        {error && <div style={styles.errorBox}>{error}</div>}

        {!loading && !error && sessions.length === 0 && (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>🏋️</div>
            <p style={styles.emptyTitle}>Aucune séance planifiée</p>
            {isCoach && (
              <p style={styles.emptyHint}>
                Clique sur "+ Créer" pour planifier la première séance.
              </p>
            )}
          </div>
        )}

        <div style={styles.sessionsList}>
          {sessions.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              onEdit={handleOpenEdit}
            />
          ))}
        </div>
      </main>

      {showForm && (
        <SessionForm
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
        />
      )}

      {editingSession && (
        <SessionForm
          session={editingSession}
          onSubmit={handleEdit}
          onCancel={() => setEditingSession(null)}
        />
      )}
    </div>
  );
}

const styles = {
  page: { minHeight: "100dvh", background: "#0f0f0f" },
  globalToast: {
    position: "fixed",
    top: "4.5rem",
    left: "50%",
    transform: "translateX(-50%)",
    background: "#14532d",
    border: "1px solid #16a34a",
    color: "#86efac",
    borderRadius: "8px",
    padding: "0.65rem 1.25rem",
    fontSize: "0.875rem",
    fontWeight: "600",
    zIndex: 200,
    whiteSpace: "nowrap",
  },
  main: {
    padding: "1.25rem 1rem 5rem",
    maxWidth: "600px",
    margin: "0 auto",
  },
  topBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "1.25rem",
  },
  pageTitle: {
    color: "#fff",
    fontSize: "1.25rem",
    fontWeight: "700",
    margin: "0 0 0.2rem",
  },
  pageSubtitle: { color: "#555", fontSize: "0.82rem", margin: 0 },
  createBtn: {
    background: "#f97316",
    border: "none",
    borderRadius: "8px",
    color: "#fff",
    fontSize: "0.9rem",
    fontWeight: "700",
    padding: "0.6rem 1rem",
    cursor: "pointer",
    flexShrink: 0,
  },
  center: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    paddingTop: "3rem",
    gap: "1rem",
  },
  spinner: {
    width: "32px",
    height: "32px",
    border: "3px solid #2a2a2a",
    borderTop: "3px solid #f97316",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  loadingText: { color: "#555", fontSize: "0.875rem", margin: 0 },
  errorBox: {
    background: "#2d1414",
    border: "1px solid #5a2a2a",
    color: "#f87171",
    borderRadius: "8px",
    padding: "0.875rem",
    fontSize: "0.875rem",
  },
  emptyState: { textAlign: "center", paddingTop: "4rem" },
  emptyIcon: { fontSize: "3rem", marginBottom: "1rem" },
  emptyTitle: {
    color: "#555",
    fontSize: "1rem",
    fontWeight: "600",
    margin: "0 0 0.5rem",
  },
  emptyHint: { color: "#444", fontSize: "0.85rem", margin: 0 },
  sessionsList: {
    display: "flex",
    flexDirection: "column",
    gap: "0.875rem",
  },
};

const styleTag = document.createElement("style");
styleTag.textContent = `@keyframes spin { to { transform: rotate(360deg); } }`;
document.head.appendChild(styleTag);