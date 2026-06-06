import { useAuth } from "../contexts/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";

export default function Header() {
  const { role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isCoach = role === "coach" || role === "admin";

  const roleBadge = {
    admin: { label: "Admin", color: "#f97316" },
    coach: { label: "Coach", color: "#3b82f6" },
    visitor: { label: "Membre", color: "#6b7280" },
  }[role];

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <header style={styles.header}>
      <div style={styles.left}>
        <span style={styles.logo}>⚡</span>
        <span style={styles.title}>CrossFit Tassin</span>
      </div>

      <div style={styles.right}>
        {/* Navigation coach */}
        {isCoach && (
          <nav style={styles.nav}>
            <button
              onClick={() => navigate("/sessions")}
              style={{
                ...styles.navBtn,
                color: location.pathname === "/sessions" ? "#f97316" : "#888",
              }}
            >
              Séances
            </button>
            <button
              onClick={() => navigate("/equipment")}
              style={{
                ...styles.navBtn,
                color: location.pathname === "/equipment" ? "#f97316" : "#888",
              }}
            >
              Matériel
            </button>
          </nav>
        )}

        <span style={{ ...styles.badge, borderColor: roleBadge.color, color: roleBadge.color }}>
          {roleBadge.label}
        </span>
        <button onClick={handleLogout} style={styles.logoutBtn}>
          Déconnexion
        </button>
      </div>
    </header>
  );
}

const styles = {
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0.875rem 1rem",
    background: "#1a1a1a",
    borderBottom: "1px solid #2a2a2a",
    position: "sticky",
    top: 0,
    zIndex: 10,
    gap: "0.5rem",
    flexWrap: "wrap",
  },
  left: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  },
  logo: { fontSize: "1.25rem" },
  title: {
    color: "#fff",
    fontWeight: "700",
    fontSize: "1rem",
    letterSpacing: "-0.01em",
  },
  right: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
  },
  nav: {
    display: "flex",
    gap: "0.25rem",
  },
  navBtn: {
    background: "transparent",
    border: "none",
    fontSize: "0.85rem",
    fontWeight: "600",
    padding: "0.35rem 0.625rem",
    cursor: "pointer",
    borderRadius: "6px",
  },
  badge: {
    border: "1px solid",
    borderRadius: "6px",
    fontSize: "0.75rem",
    fontWeight: "600",
    padding: "0.2rem 0.6rem",
  },
  logoutBtn: {
    background: "transparent",
    border: "1px solid #444",
    borderRadius: "6px",
    color: "#aaa",
    fontSize: "0.8rem",
    padding: "0.35rem 0.75rem",
    cursor: "pointer",
  },
};