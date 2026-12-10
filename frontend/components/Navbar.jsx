import { useNavigate } from "react-router-dom";
import { useAuth } from "../src/context/AuthContext"

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;
  return (
    <nav>
      <span>{user.email} ({user.role})</span>
      <button
        onClick={() => {
          logout();
          navigate("/login");
        }}
      >
        Déconnexion
      </button>
    </nav>
  );
}