import "dotenv/config";
import { connectDB } from "../db.js";
import { User } from "../models/user.js";
import { Secteur } from "../models/Secteur.js";
import { Site } from "../models/Site.js";
import { Intervention } from "../models/Intervention.js";

const PASSWORD = "GeoAssist2026!";
const p = (lng, lat) => ({ type: "Point", coordinates: [lng, lat] });
const ago = (hours) => new Date(Date.now() - hours * 3600 * 1000);

async function seed() {
  await connectDB(process.env.MONGODB_URI);
  await Promise.all(
    [User, Secteur, Site, Intervention].map((M) => M.deleteMany({}))
  );

  const [karim, sara] = await User.create([
    { name: "Karim El Idrissi", email: "karim.client@example.com", passwordHash: PASSWORD, role: "client" },
    { name: "Sara Benali", email: "sara.client@example.com", passwordHash: PASSWORD, role: "client" },
  ]);
  const [youssef, hind] = await User.create([
    { name: "Youssef Tazi", email: "youssef.tech@example.com", passwordHash: PASSWORD, role: "technicien",
      isAvailable: true, location: p(-6.8400, 34.0000), locationUpdatedAt: ago(1) },
    { name: "Hind Alaoui", email: "hind.tech@example.com", passwordHash: PASSWORD, role: "technicien",
      isAvailable: false, location: p(-7.6000, 33.5700), locationUpdatedAt: ago(2) },
  ]);

  const [rabat, casa, fes] = await Secteur.create([
    { code: "RABAT", label: "Rabat - Agdal", isActive: true },
    { code: "CASA", label: "Casablanca - Aïn Sebaa", isActive: true },
    { code: "FES", label: "Fès - Médina", isActive: false },
  ]);

  const [a1, a2, a3, b1, b2, b3] = await Site.create([
    { name: "Immeuble Atlas", address: "12 av. Fal Ould Oumeir, Agdal, Rabat", client: karim._id, secteur: rabat._id, location: p(-6.8498, 34.0031) },
    { name: "Résidence Riad Center", address: "Hay Riad, Rabat", client: karim._id, secteur: rabat._id, location: p(-6.8710, 34.0210) },
    { name: "Riad Médina", address: "Rue Talaa Kebira, Fès", client: karim._id, secteur: fes._id, location: p(-5.3700, 34.0370) },
    { name: "Entrepôt Aïn Sebaa", address: "Zone industrielle Aïn Sebaa, Casablanca", client: sara._id, secteur: casa._id, location: p(-7.5890, 33.5720) },
    { name: "Bureau Technopark", address: "Technopark, Casablanca", client: sara._id, secteur: casa._id, location: p(-7.5900, 33.5400) },
    { name: "Agence Derb Ghallef", address: "Derb Ghallef, Casablanca", client: sara._id, secteur: casa._id, location: p(-7.6310, 33.5900) },
  ]);

  const h = (status, actor, date) => ({ status, actor: actor._id, date });
  const mk = (data) => Intervention.create(data);

  await mk({ title: "Climatisation coupée", description: "Split ne refroidit plus au 3e étage.", client: karim._id, site: a1._id, secteur: rabat._id, location: a1.location, status: "a_prendre_en_charge", history: [h("a_prendre_en_charge", karim, ago(6))] });
  await mk({ title: "Interphone HS", description: "Aucune réponse au portail.", client: karim._id, site: a1._id, secteur: rabat._id, location: a1.location, status: "a_prendre_en_charge", history: [h("a_prendre_en_charge", karim, ago(5))] });
  await mk({ title: "Fuite toiture", description: "Infiltration après la pluie.", client: karim._id, site: a2._id, secteur: rabat._id, location: a2.location, status: "a_prendre_en_charge", history: [h("a_prendre_en_charge", karim, ago(4))] });
  await mk({ title: "Store motorisé bloqué", description: "Store resté en position haute.", client: karim._id, site: a2._id, secteur: rabat._id, location: a2.location, status: "a_prendre_en_charge", history: [h("a_prendre_en_charge", karim, ago(3))] });
  await mk({ title: "Portail automatique bloqué", description: "Moteur ne répond plus.", client: karim._id, site: a1._id, secteur: rabat._id, location: a1.location, status: "a_prendre_en_charge", history: [h("a_prendre_en_charge", karim, ago(2))] });
  await mk({ title: "Caméras hors ligne", description: "4 caméras muettes.", client: sara._id, site: b1._id, secteur: casa._id, location: b1.location, status: "a_prendre_en_charge", history: [h("a_prendre_en_charge", sara, ago(1))] });

  await mk({ title: "Groupe électrogène", description: "Ne démarre pas lors du test hebdomadaire.",
    client: sara._id, site: b1._id, secteur: casa._id, location: b1.location,
    status: "terminee", technician: youssef._id,
    createdAt: new Date("2026-12-05T09:00:00Z"), closedAt: new Date("2026-12-05T09:30:00Z"),
    history: [h("a_prendre_en_charge", sara, new Date("2026-12-05T09:00:00Z")), h("affectee", youssef, new Date("2026-12-05T09:05:00Z")), h("en_cours", youssef, new Date("2026-12-05T09:10:00Z")), h("terminee", youssef, new Date("2026-12-05T09:30:00Z"))],
    notes: [{ text: "Batterie de démarrage remplacée, test OK.", author: youssef._id, date: new Date("2026-12-05T09:30:00Z") }] });
  await mk({ title: "Serveur chauffage", description: "Température anormale dans la salle serveur.",
    client: sara._id, site: b2._id, secteur: casa._id, location: b2.location,
    status: "terminee", technician: youssef._id,
    createdAt: new Date("2026-12-05T10:00:00Z"), closedAt: new Date("2026-12-05T11:30:00Z"),
    history: [h("a_prendre_en_charge", sara, new Date("2026-12-05T10:00:00Z")), h("affectee", youssef, new Date("2026-12-05T10:15:00Z")), h("en_cours", youssef, new Date("2026-12-05T10:30:00Z")), h("terminee", youssef, new Date("2026-12-05T11:30:00Z"))],
    notes: [{ text: "Ventilateur encrassé nettoyé, redémarrage surveillé 30 min.", author: youssef._id, date: new Date("2026-12-05T11:30:00Z") }] });
  // (bloc "Alarme technique" retiré le 11/12 : le brief demande 10 interventions, la version précédente en créait 11 ; la recette US13 reste valide : 2 clôturées CASA à 30 et 90 min + 1 ouverte CASA)

  await mk({ title: "Éclairage parking", description: "Trois projecteurs éteints.",
    client: karim._id, site: a2._id, secteur: rabat._id, location: a2.location,
    status: "en_cours", technician: youssef._id,
    history: [h("a_prendre_en_charge", karim, ago(26)), h("affectee", youssef, ago(25)), h("en_cours", youssef, ago(24))],
    notes: [{ text: "Projecteurs commandés, livraison prévue demain matin.", author: youssef._id, date: ago(20) }] });
  await mk({ title: "Store extérieur", description: "Store arraché par le vent.",
    client: karim._id, site: a3._id, secteur: fes._id, location: a3.location,
    status: "affectee", technician: hind._id,
    history: [h("a_prendre_en_charge", karim, ago(30)), h("affectee", hind, ago(28))] });

  const counts = await Promise.all(
    [User, Secteur, Site, Intervention].map((M) => M.countDocuments())
  );
  console.log("Seed terminé :", counts[0], "users,", counts[1], "secteurs,", counts[2], "sites,", counts[3], "interventions");  process.exit(0);
}
  

seed().catch((err) => {
  console.error("Seed échoué :", err.message);
  process.exit(1);
});