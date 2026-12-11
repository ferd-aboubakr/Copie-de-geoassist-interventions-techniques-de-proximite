import { useMeQuery } from "../services/auth/queries";

export default function EspaceClient() {
  const { data: me, isPending } = useMeQuery();

  if (isPending) return <p className="p-8">Chargement du profil...</p>;

  return (
    <div className="p-8">
      <h1 className="text-xl font-bold">Espace client</h1>
      <p className="mt-2">Connecté : {me.name} ({me.role})</p>
      <p className="mt-4 text-sm text-muted-foreground">
        Vos sites et vos signalements arriveront dans la prochaine passe.
      </p>
    </div>
  );
}