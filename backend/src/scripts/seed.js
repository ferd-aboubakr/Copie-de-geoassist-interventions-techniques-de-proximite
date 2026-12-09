import "dotenv/config";
import { connectDB } from "../db.js";
import { User } from "../models/user.js";

const PASSWORD = "GeoAssist2026!";
const p = (lng, lat) => ({ type: "Point", coordinates: [lng, lat] });
const ago = (hours) => new Date(Date.now() - hours * 3600 * 1000);

async function seed() {
  await connectDB(process.env.MONGODB_URI);
  await Promise.all(
    [User].map((M) => M.deleteMany({}))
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




  const counts = await Promise.all(
    [User].map((M) => M.countDocuments())
  );
  console.log(`Seed terminé : ${counts[0]} users `);
  console.log("Comptes de démonstration (mot de passe commun : " + PASSWORD + ") :");
  console.log("  karim.client@example.com (client) · sara.client@example.com (client)");
  console.log("  youssef.tech@example.com (technicien, disponible, Rabat) · hind.tech@example.com (technicien, indisponible, Casablanca)");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed échoué :", err.message);
  process.exit(1);
});