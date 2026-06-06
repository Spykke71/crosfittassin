import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { joinSession, leaveSession, deleteSession } from "../services/sessions.service";
import ParticipantsList from "./ParticipantsList";

// Formate un Timestamp Firestore en texte lisible
function formatDate(ts) {
  if (!ts) return "";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

function formatTime(ts) {
  if (!ts) return "";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

// Son "Champion !" via Web Audio API
function playChampionSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const notes = [523, 659, 784, 1047]; // Do Mi Sol Do
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      osc.type = "sine";
      gain.gain.setValueAtTime(0.3, ctx.currentTime + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.3);
      osc.start(ctx.currentTime + i * 0.12);
      osc.stop(ctx.currentTime + i * 0.12 + 0.35);
    });
  } catch (e) {
    // Navigateur sans Web Audio — silencieux
  }
}

export default function SessionCard({ session, onEdit }) {
  const { currentUser, isCoach } = useAuth();
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const participants = session.participants || [];
  const placesLeft = session.maxPlaces - participants.length;
  const isFull = placesLeft <= 0;
  const isRegistered = participants.some((p) => p.email === currentUser?.email);

  const typeColor = session.type === "Hyrox" ? "#3b82f6" : "#f97316";

  function showToast(msg, success = true) {
    setToast({ msg, success });
    setTimeout(() => setToast(null), 3000);
  }

  async function handleJoin() {
    if (!currentUser) return;
    setLoading(true);
    try {
      const name = currentUser.displayName || currentUser.email.split("@")[0];
      await joinSession(session.id, {
        name,
        email: currentUser.email,
        uid: currentUser.uid,
      });
      playChampionSound();
      showToast("🏆 Champion ! Tu es inscrit !");
    } catch (err) {
      showToast("Erreur lors de l'inscription.", false);
    } finally {
      setLoading(false);
    }
  }

  async function handleLeave() {
    if (!currentUser) return;
    setLoading(true);
    try {
      const participant = participants.find((p) => p.email === currentUser.email);
      if (participant) {
        await leaveSession(session.id, participant);
        showToast("Tu t'es désinscrit.");
      }
    } catch (err) {
      showToast("Erreur lors de la désinscription.", false);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Supprimer la séance "${session.title}" ?`)) return;
    try {
      await deleteSession(session.id);
    } catch (err) {
      showToast("Erreur lors de la suppression.", false);
    }
  }

  return (
    <div style={styles.card}>
      {/* Toast notification */}
      {toast && (
        <div style={{
          ...styles.toast,
          background: toast.success ? "#14532d" : "#2d1414",
          borderColor: toast.success ? "#16a34a" : "#dc2626",
          color: toast.success ? "#86efac" : "#f87171",
        }}>
          {toast.msg}
        </div>
      )}

      {/* En-tête de la carte */}
      <div style={styles.cardHeader}>
        <div style={styles.headerLeft}>
          <span style={{ ...styles.typeBadge, background: typeColor + "22", color: typeColor, borderColor: typeColor + "55" }}>
            {session.type}
          </span>
          <div>
            <div style={styles.sessionTitle}>{session.title}</div>
            <div style={styles.dateTime}>
              {formatDate(session.date)} · {formatTime(session.date)}
            </div>
          </div>
        </div>

        {/* Places restantes */}
        <div style={styles.places}>
          <span style={{
            ...styles.placesCount,
            color: isFull ? "#ef4444" : placesLeft <= 3 ? "#f97316" : "#22c55e",
          }}>
            {isFull ? "Complet" : `${placesLeft} place${placesLeft > 1 ? "s" : ""}`}
          </span>
          <span style={styles.placesTotal}>{participants.length}/{session.maxPlaces}</span>
        </div>
      </div>

      {/* Boutons d'action */}
      <div style={styles.actions}>
        {/* Inscription / désinscription */}
        {isRegistered ? (
          <button
            onClick={handleLeave}
            disabled={loading}
            style={{ ...styles.btn, ...styles.btnLeave }}
          >
            {loading ? "…" : "Se désinscrire"}
          </button>
        ) : (
          <button
            onClick={handleJoin}
            disabled={loading || isFull}
            style={{
              ...styles.btn,
              ...styles.btnJoin,
              opacity: isFull ? 0.4 : 1,
              cursor: isFull ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "…" : isFull ? "Complet" : "S'inscrire"}
          </button>
        )}

        {/* Bouton détails */}
        <button
          onClick={() => setExpanded((v) => !v)}
          style={{ ...styles.btn, ...styles.btnDetails }}
        >
          {expanded ? "Masquer" : "Détails"}
        </button>

        {/* Actions coach */}
        {isCoach && (
          <>
            <button
              onClick={() => onEdit(session)}
              style={{ ...styles.btn, ...styles.btnEdit }}
            >
              Modifier
            </button>
            <button
              onClick={handleDelete}
              style={{ ...styles.btn, ...styles.btnDelete }}
            >
              Supprimer
            </button>
          </>
        )}
      </div>

      {/* Section détails dépliable */}
      {expanded && (
        <div style={styles.details}>
          {session.content && (
            <div style={styles.content}>
              <div style={styles.contentLabel}>Programme</div>
              <pre style={styles.contentText}>{session.content}</pre>
            </div>
          )}
          <ParticipantsList session={session} />
        </div>
      )}
    </div>
  );
}

const styles = {
  card: {
    background: "#1a1a1a",
    border: "1px solid #2a2a2a",
    borderRadius: "12px",
    padding: "1rem",
    position: "relative",
    overflow: "hidden",
  },
  toast: {
    position: "absolute",
    top: "0.5rem",
    left: "0.5rem",
    right: "0.5rem",
    border: "1px solid",
    borderRadius: "8px",
    padding: "0.6rem 0.875rem",
    fontSize: "0.85rem",
    fontWeight: "600",
    zIndex: 5,
    textAlign: "center",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "0.75rem",
    marginBottom: "0.875rem",
  },
  headerLeft: {
    display: "flex",
    gap: "0.625rem",
    alignItems: "flex-start",
    flex: 1,
    minWidth: 0,
  },
  typeBadge: {
    border: "1px solid",
    borderRadius: "6px",
    fontSize: "0.7rem",
    fontWeight: "700",
    padding: "0.2rem 0.5rem",
    whiteSpace: "nowrap",
    marginTop: "2px",
    flexShrink: 0,
  },
  sessionTitle: {
    color: "#fff",
    fontWeight: "700",
    fontSize: "0.95rem",
    lineHeight: 1.3,
    wordBreak: "break-word",
  },
  dateTime: {
    color: "#888",
    fontSize: "0.8rem",
    marginTop: "2px",
    textTransform: "capitalize",
  },
  places: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    flexShrink: 0,
  },
  placesCount: {
    fontSize: "0.85rem",
    fontWeight: "700",
  },
  placesTotal: {
    color: "#555",
    fontSize: "0.75rem",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
  btn: {
    borderRadius: "7px",
    fontSize: "0.8rem",
    fontWeight: "600",
    padding: "0.5rem 0.875rem",
    cursor: "pointer",
    border: "none",
  },
  btnJoin: {
    background: "#f97316",
    color: "#fff",
  },
  btnLeave: {
    background: "#2a1a08",
    color: "#f97316",
    border: "1px solid #f9731655",
  },
  btnDetails: {
    background: "#222",
    color: "#aaa",
    border: "1px solid #333",
  },
  btnEdit: {
    background: "#1a2a3a",
    color: "#60a5fa",
    border: "1px solid #1e3a5f",
  },
  btnDelete: {
    background: "#2d1414",
    color: "#f87171",
    border: "1px solid #5a2a2a",
  },
  details: {
    marginTop: "0.875rem",
    paddingTop: "0.875rem",
    borderTop: "1px solid #2a2a2a",
  },
  content: {
    marginBottom: "0.75rem",
  },
  contentLabel: {
    color: "#aaa",
    fontSize: "0.75rem",
    fontWeight: "600",
    marginBottom: "0.4rem",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  contentText: {
    color: "#ccc",
    fontSize: "0.85rem",
    lineHeight: "1.6",
    margin: 0,
    whiteSpace: "pre-wrap",
    fontFamily: "inherit",
  },
};