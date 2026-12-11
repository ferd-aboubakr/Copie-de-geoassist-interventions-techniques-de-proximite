import { useMeQuery } from "../services/auth/queries"

export default function EspaceTechnicien() {

    const {data: me, isPending} = useMeQuery()

    if(isPending) return <p> Chargement en cours ...</p>

   return( <div className="p-8">
      <h1 className="text-xl font-bold">Espace technicien</h1>
      <p className="mt-2">Connecté : {me.name} ({me.role})</p>
      <p className="mt-4 text-sm text-muted-foreground">
        Position, disponibilité et interventions proches arriveront dans la prochaine passe
      </p>
    </div>)
}