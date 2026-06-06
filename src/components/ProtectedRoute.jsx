import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

/**
 * Protège une route : redirige vers /login si non connecté.
 * Usage : <ProtectedRoute><MonComposant /></ProtectedRoute>
 */
export default function ProtectedRoute({ children }) {
  const { currentUser } = useAuth();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  return children;
}