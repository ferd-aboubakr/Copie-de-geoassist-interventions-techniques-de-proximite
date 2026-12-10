import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../src/context/AuthContext"

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  async function gererSubmit(e) {
    e.preventDefault();
    setErreur("");
    setEnvoi(true);
    try {
      const user = await login(email, password);
      navigate(user.role === "technicien" ? "/technicien" : "/client");
    } catch (err) {
      setErreur(err.response?.data?.message || "Identifiants invalides");
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <form onSubmit={gererSubmit}>
      <h1>Connexion</h1>
      {erreur && <p role="alert">{erreur}</p>}
      <label>
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <label>
        Mot de passe
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </label>
      <button type="submit" disabled={envoi}>
        {envoi ? "Connexion en cours" : "Se connecter"}
      </button>
    </form>
  );
}
