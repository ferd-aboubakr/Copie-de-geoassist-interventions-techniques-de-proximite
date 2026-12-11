import { useNavigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext"
import { Button } from "./ui/button";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();


  function gererLogout() {
    logout();
    navigate("/login", { replace: true });
  }


  return (
    <div className="min-h-screen bg-background">
      <nav className="flex items-center justify-between border-b px-4 py-3 ">
        <span className="text-sm text-muted-foreground">
          {user?.email} ({user?.role})
        </span>
        <Button variant="outline" onClick={gererLogout}>
          Déconnexion
        </Button>
      </nav>
      <Outlet />
    </div>
  );
}