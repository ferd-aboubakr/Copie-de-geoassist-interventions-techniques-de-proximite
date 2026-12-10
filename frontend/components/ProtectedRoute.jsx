import { Navigate } from "react-router-dom";
import { useAuth } from "../src/context/AuthContext"
export default function ProtectedRoute({ roles, children }) {
  const { user, chargement } = useAuth();
  if (chargement) return <p>Chargement en cours</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/login" replace />;
  return children;
}