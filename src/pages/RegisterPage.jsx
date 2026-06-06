import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const ERROR_MESSAGES = {
  "auth/email-already-in-use": "Cet email est déjà utilisé. Connecte-toi.",
  "auth/invalid-email": "Adresse email invalide.",
  "auth/weak-password": "Le mot de passe est trop faible (minimum 6 caractères).",
};

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    // Validation mot de passe
    if (password.length < 6) {
      return setError("Le mot de passe doit faire au moins 6 caractères.");
    }
    if (password !== confirm) {
      return setError("Les mots de passe ne correspondent pas.");
    }

    setLoading(true);
    try {
      await register(email, password);
      navigate("/sessions");
    } catch (err) {
      setError(ERROR_MESSAGES[err.code] || "Une erreur est survenue. Réessaie.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.logo}>⚡</div>
          <h1 style={styles.title}>CrossFit Tassin</h1>
          <p style={styles.subtitle}>Crée ton compte pour rejoindre le groupe</p>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} style={styles.form}>
          {error && (
            <div style={styles.errorBox}>
              {error}
            </div>
          )}

          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ton@email.com"
              required
              style={styles.input}
              autoComplete="email"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 caractères"
              required
              style={styles.input}
              autoComplete="new-password"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Confirmer le mot de passe</label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="••••••••"
              required
              style={{
                ...styles.input,
                borderColor:
                  confirm && confirm !== password ? "#ef4444" : "#333",
              }}
              autoComplete="new-password"
            />
            {confirm && confirm !== password && (
              <span style={styles.fieldError}>
                Les mots de passe ne correspondent pas
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.button,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "Création…" : "Créer mon compte"}
          </button>
        </form>

        {/* Lien connexion */}
        <p style={styles.footer}>
          Déjà un compte ?{" "}
          <Link to="/login" style={styles.link}>
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100dvh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#0f0f0f",
    padding: "1rem",
  },
  card: {
    background: "#1a1a1a",
    border: "1px solid #2a2a2a",
    borderRadius: "16px",
    padding: "2rem 1.5rem",
    width: "100%",
    maxWidth: "400px",
  },
  header: {
    textAlign: "center",
    marginBottom: "2rem",
  },
  logo: {
    fontSize: "2.5rem",
    marginBottom: "0.5rem",
  },
  title: {
    color: "#ffffff",
    fontSize: "1.5rem",
    fontWeight: "700",
    margin: "0 0 0.5rem",
    letterSpacing: "-0.02em",
  },
  subtitle: {
    color: "#888",
    fontSize: "0.9rem",
    margin: 0,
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
    padding: "0.75rem 1rem",
    fontSize: "0.875rem",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "0.4rem",
  },
  label: {
    color: "#aaa",
    fontSize: "0.85rem",
    fontWeight: "500",
  },
  input: {
    background: "#111",
    border: "1px solid #333",
    borderRadius: "8px",
    color: "#fff",
    fontSize: "1rem",
    padding: "0.75rem 1rem",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
  },
  fieldError: {
    color: "#f87171",
    fontSize: "0.8rem",
  },
  button: {
    background: "#f97316",
    border: "none",
    borderRadius: "8px",
    color: "#fff",
    fontSize: "1rem",
    fontWeight: "700",
    padding: "0.875rem",
    marginTop: "0.5rem",
    letterSpacing: "0.02em",
  },
  footer: {
    textAlign: "center",
    color: "#666",
    fontSize: "0.875rem",
    marginTop: "1.5rem",
    marginBottom: 0,
  },
  link: {
    color: "#f97316",
    textDecoration: "none",
    fontWeight: "600",
  },
};