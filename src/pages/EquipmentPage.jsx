import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import {
  subscribeToEquipment,
  addEquipment,
  incrementEquipment,
  decrementEquipment,
} from "../services/equipment.service";
import Header from "../components/Header";

export default function EquipmentPage() {
  const { isCoach } = useAuth();
  const navigate = useNavigate();

  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newItem, setNewItem] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isCoach) navigate("/sessions");
  }, [isCoach, navigate]);

  useEffect(() => {
    const unsubscribe = subscribeToEquipment((items) => {
      setEquipment(items);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    if (!newItem.trim()) return;
    setAdding(true);
    setError("");
    try {
      await addEquipment(newItem);
      setNewItem("");
    } catch (err) {
      setError("Erreur lors de l'ajout. Réessaie.");
    } finally {
      setAdding(false);
    }
  }

  async function handleIncrement(id) {
    try {
      await incrementEquipment(id);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleDecrement(id, quantity) {
    try {
      await decrementEquipment(id, quantity);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div style={styles.page}>
      <Header />

      <main style={styles.main}>
        <div style={styles.topBar}>
          <button onClick={() => navigate("/sessions")} style={styles.backBtn}>
            ← Retour
          </button>
          <h1 style={styles.pageTitle}>Matériel disponible</h1>
        </div>

        {/* Formulaire ajout */}
        <form onSubmit={handleAdd} style={styles.addForm}>
          <input
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            placeholder="Ex: Kettlebell 24kg, Barbell, Rameur…"
            style={styles.input}
            disabled={adding}
          />
          <button
            type="submit"
            disabled={adding || !newItem.trim()}
            style={{
              ...styles.addBtn,
              opacity: adding || !newItem.trim() ? 0.5 : 1,
            }}
          >
            {adding ? "…" : "Ajouter"}
          </button>
        </form>

        {error && <div style={styles.errorBox}>{error}</div>}

        {loading && <p style={styles.loadingText}>Chargement du matériel…</p>}

        {!loading && equipment.length === 0 && (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>🏗️</div>
            <p style={styles.emptyText}>Aucun matériel renseigné</p>
            <p style={styles.emptyHint}>
              Utilise le champ ci-dessus pour ajouter ton premier équipement.
            </p>
          </div>
        )}

        {/* Tags matériel avec boutons + et − */}
        {!loading && equipment.length > 0 && (
          <>
            <div style={styles.tagsContainer}>
              {equipment.map((item) => (
                <div key={item.id} style={styles.tag}>
                  {/* Bouton décrémenter / supprimer */}
                  <button
                    onClick={() => handleDecrement(item.id, item.quantity)}
                    style={styles.tagActionBtn}
                    title={item.quantity <= 1 ? "Supprimer" : "Retirer un exemplaire"}
                  >
                    {item.quantity <= 1 ? "✕" : "−"}
                  </button>

                  {/* Nom */}
                  <span style={styles.tagName}>{item.name}</span>

                  {/* Quantité */}
                  {item.quantity > 1 && (
                    <span style={styles.tagQty}>×{item.quantity}</span>
                  )}

                  {/* Bouton incrémenter */}
                  <button
                    onClick={() => handleIncrement(item.id)}
                    style={{ ...styles.tagActionBtn, ...styles.tagAddBtn }}
                    title="Ajouter un exemplaire"
                  >
                    +
                  </button>
                </div>
              ))}
            </div>

            <p style={styles.count}>
              {equipment.length} équipement{equipment.length > 1 ? "s" : ""} référencé{equipment.length > 1 ? "s" : ""}
            </p>
          </>
        )}
      </main>
    </div>
  );
}

const styles = {
  page: { minHeight: "100dvh", background: "#0f0f0f" },
  main: {
    padding: "1.25rem 1rem 4rem",
    maxWidth: "600px",
    margin: "0 auto",
  },
  topBar: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    marginBottom: "1.5rem",
  },
  backBtn: {
    background: "transparent",
    border: "1px solid #333",
    borderRadius: "7px",
    color: "#888",
    fontSize: "0.85rem",
    padding: "0.4rem 0.75rem",
    cursor: "pointer",
    flexShrink: 0,
  },
  pageTitle: {
    color: "#fff",
    fontSize: "1.2rem",
    fontWeight: "700",
    margin: 0,
  },
  addForm: {
    display: "flex",
    gap: "0.625rem",
    marginBottom: "1rem",
  },
  input: {
    flex: 1,
    background: "#1a1a1a",
    border: "1px solid #333",
    borderRadius: "8px",
    color: "#fff",
    fontSize: "0.9rem",
    padding: "0.7rem 0.875rem",
    outline: "none",
    fontFamily: "inherit",
  },
  addBtn: {
    background: "#f97316",
    border: "none",
    borderRadius: "8px",
    color: "#fff",
    fontSize: "0.9rem",
    fontWeight: "700",
    padding: "0.7rem 1.1rem",
    cursor: "pointer",
    flexShrink: 0,
  },
  errorBox: {
    background: "#2d1414",
    border: "1px solid #5a2a2a",
    color: "#f87171",
    borderRadius: "8px",
    padding: "0.75rem",
    fontSize: "0.875rem",
    marginBottom: "1rem",
  },
  loadingText: { color: "#555", fontSize: "0.875rem" },
  emptyState: { textAlign: "center", paddingTop: "3rem" },
  emptyIcon: { fontSize: "2.5rem", marginBottom: "0.75rem" },
  emptyText: {
    color: "#555",
    fontSize: "1rem",
    fontWeight: "600",
    margin: "0 0 0.4rem",
  },
  emptyHint: { color: "#444", fontSize: "0.85rem", margin: 0 },
  tagsContainer: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.625rem",
    marginBottom: "1.25rem",
  },
  tag: {
    display: "flex",
    alignItems: "center",
    gap: "0.35rem",
    background: "#1a1a1a",
    border: "1px solid #2a2a2a",
    borderRadius: "999px",
    padding: "0.25rem 0.35rem",
  },
  tagName: {
    color: "#fff",
    fontSize: "0.875rem",
    fontWeight: "500",
    padding: "0 0.25rem",
  },
  tagQty: {
    background: "#f97316",
    color: "#fff",
    fontSize: "0.7rem",
    fontWeight: "700",
    borderRadius: "999px",
    padding: "0.1rem 0.45rem",
  },
  tagActionBtn: {
    background: "#2a2a2a",
    border: "none",
    borderRadius: "50%",
    color: "#888",
    fontSize: "0.75rem",
    fontWeight: "700",
    width: "22px",
    height: "22px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    flexShrink: 0,
    lineHeight: 1,
  },
  tagAddBtn: {
    color: "#f97316",
  },
};