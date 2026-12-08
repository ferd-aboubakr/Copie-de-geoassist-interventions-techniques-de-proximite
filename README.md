# GeoAssist : interventions techniques de proximité

Application full-stack de gestion d'interventions techniques géolocalisées. Les clients signalent des pannes sur leurs sites ; les techniciens déclarent leur position et leur disponibilité ; l'API calcule avec MongoDB (agrégation `$geoNear` + index `2dsphere`) les interventions ouvertes les plus proches, dans un rayon de 0,1 à 50 km, limitées aux 5 plus proches et triées par distance.

## 1. Architecture

Monorepo : un seul dépôt, deux applications, une base de données conteneurisée.


| Couche          | Emplacement          | Rôle                                                                                                     |
| --------------- | -------------------- | -------------------------------------------------------------------------------------------------------- |
| API REST        | `backend/`           | Node.js + Express (modules ES), Mongoose, authentification JWT, logique métier, agrégations géospatiales |
| Client web      | `frontend/`          | React (Vite), React Router, Context API, React-Leaflet                                                   |
| Base de données | `docker-compose.yml` | MongoDB 7, volume persistant `geoassist-data`, port 27017                                                |


```mermaid
flowchart LR
  C[Client React] -->|HTTP + JWT| A[API Express]
  A -->|Mongoose| B[(MongoDB Docker)]
  B -->|index 2dsphere| A
  A -->|JSON| C
```

Chaque requête traverse le pipeline dans l'ordre : `dotenv` → `cors` → `express.json()` → routes (protégées par `requireAuth` / `requireRole`) → modèles Mongoose → MongoDB. Toute erreur remonte vers un gestionnaire central unique qui répond toujours avec la même forme JSON `{ "error": "..." }`.

```
├── docker-compose.yml       # MongoDB 7 + volume persistant
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example          # modèle de configuration
│   ├── package.json          # "type": "module" (ESM)
│   └── src/
│       ├── server.js         # pipeline Express + gestionnaire d'erreurs central
│       ├── db.js             # connexion Mongoose
│       ├── errors.js         # classe ApiError
│       ├── models/           # User, Secteur, Site, Intervention, geojsonPoint
│       ├── middleware/       # requireAuth, requireRole
│       ├── routes/           # auth, secteurs, sites, interventions...
│       └── scripts/seed.js   # jeu de données de démonstration
└── frontend/                # application React (Vite)
```

## 2. Installation

Prérequis : Node.js 20 ou plus, npm, Docker Desktop.

```bash
# 1. Cloner le dépôt
git clone https://github.com/ferd-aboubakr/Copie-de-geoassist-interventions-techniques-de-proximite.git
cd Copie-de-geoassist-interventions-techniques-de-proximite

# 2. Lancer MongoDB (conteneur Docker)
docker compose up -d

# 3. Back-end
cd backend
cp .env.example .env        # puis renseigner JWT_SECRET
npm install
npm run seed               # crée le jeu de données de démonstration
npm run dev                 # API sur http://localhost:3000

# 4. Front-end
cd ../frontend
npm install
npm run dev                 # interface sur http://localhost:5173
```

Variables d'environnement du back-end (fichier `backend/.env`, copié depuis `.env.example`) :


| Variable         | Exemple                               | Description                                                                  |
| ---------------- | ------------------------------------- | ---------------------------------------------------------------------------- |
| `PORT`           | `3000`                                | Port d'écoute de l'API (5000 est réservé par le récepteur AirPlay sur macOS) |
| `MONGODB_URI`    | `mongodb://localhost:27017/geoassist` | Chaîne de connexion MongoDB                                                  |
| `JWT_SECRET`     | chaîne aléatoire                      | Secret de signature des tokens (jamais commis sur GitHub)                    |
| `JWT_EXPIRES_IN` | `24h`                                 | Durée de validité des tokens                                                 |
| `CLIENT_URL`     | `http://localhost:5173`               | Origine autorisée pour CORS                                                  |


Comptes de démonstration (créés par `npm run seed`, mot de passe commun : `GeoAssist2026!`) :


| Email                      | Rôle       | Détail                                 |
| -------------------------- | ---------- | -------------------------------------- |
| `karim.client@example.com` | client     | 3 sites (Rabat et Fès)                 |
| `sara.client@example.com`  | client     | 3 sites (Casablanca)                   |
| `youssef.tech@example.com` | technicien | disponible, positionné à Rabat         |
| `hind.tech@example.com`    | technicien | indisponible, positionnée à Casablanca |


## 3. Modèles

Quatre collections Mongoose. Les relations utilisent des références `ObjectId` (`ref`), sauf la position de l'intervention qui est copiée volontairement (dénormalisation : l'intervention garde la vérité du moment de la création, même si le site est déplacé ensuite).

```
User 1──n Site          (client propriétaire)
User 1──n Intervention   (client demandeur, technicien affecté)
Secteur 1──n Site
Site 1──n Intervention
```

**User** : `name` (trim), `email` (unique, `lowercase` + `trim`, regex), `passwordHash` (bcrypt, `select: false` : jamais renvoyé par défaut), `role` (énumération `client` / `technicien`), `isAvailable`, `location` (point GeoJSON), `locationUpdatedAt`. Un hook `pre("save")` hache le mot de passe ; la méthode d'instance `comparePassword` sert à la connexion.

**Secteur** : `code` (unique, majuscules), `label`, `isActive` (un secteur inactif refuse les nouvelles interventions).

**Site** : `name`, `address`, `client` (réf. User), `secteur` (réf. Secteur), `location` (point GeoJSON requis, validé). Index `{ location: "2dsphere" }`.

**Intervention** : `title`, `description`, `client`, `site`, `secteur` (copiés du site à la création), `technician` (null tant que non affectée), `location` (copiée du site), `status` (énumération `a_prendre_en_charge` / `affectee` / `en_cours` / `terminee`), `createdAt`, `closedAt`, `history` (tableau append-only : statut, acteur, date), `notes` (tableau append-only : texte 1 à 1000 caractères, auteur, date). Index `{ location: "2dsphere" }`.

**Point GeoJSON** (sous-schéma réutilisé) : `type` fixé à `"Point"`, `coordinates` = tableau de 2 nombres `[longitude, latitude]` avec bornes validées côté serveur.

## 4. Endpoints

Toutes les routes sont préfixées par `/api`. Sauf mention contraire, un token JWT valide est requis (`Authorization: Bearer <token>`).


| Méthode | Route                                    | Accès               | Description                                                                      |
| ------- | ---------------------------------------- | ------------------- | -------------------------------------------------------------------------------- |
| `GET`   | `/api/health`                            | public              | Sonde de vie : statut API + base                                                 |
| `POST`  | `/api/auth/login`                        | public              | Connexion, renvoie un JWT `{ sub, role }`                                        |
| `GET`   | `/api/auth/me`                           | connecté            | Profil de l'utilisateur connecté                                                 |
| `GET`   | `/api/secteurs`                          | connecté            | Secteurs (paramètre `?actifs=true` pour les actifs seuls)                        |
| `GET`   | `/api/sites`                             | client              | Sites du client connecté uniquement                                              |
| `POST`  | `/api/sites`                             | client              | Création : 400 si secteur inactif ou coordonnées invalides                       |
| `PATCH` | `/api/sites/:id`                         | client propriétaire | Modification : 409 (gel) si le site a des interventions et que `location` change |
| `POST`  | `/api/interventions`                     | client              | Signalement sur un de ses sites : 400 si secteur inactif                         |
| `GET`   | `/api/interventions`                     | selon rôle          | Liste avec filtres combinés `?statut=` et `?secteur=`                            |
| `GET`   | `/api/interventions/:id`                 | périmètre           | Détail + journal : 403 si hors du périmètre de l'utilisateur                     |
| `POST`  | `/api/interventions/:id/prise-en-charge` | technicien          | Affectation : 409 si déjà affectée                                               |
| `POST`  | `/api/interventions/:id/demarrer`        | technicien affecté  | Passage `affectee` → `en_cours`                                                  |
| `POST`  | `/api/interventions/:id/terminer`        | technicien affecté  | Clôture : `en_cours` → `terminee`, date de clôture                               |
| `POST`  | `/api/interventions/:id/notes`           | périmètre           | Note 1 à 1000 caractères : 409 si intervention clôturée                          |
| `PATCH` | `/api/techniciens/position`              | technicien          | Déclare position (GeoJSON validé) + disponibilité                                |
| `GET`   | `/api/interventions/proximite`           | technicien          | Recherche de proximité (voir section 6)                                          |
| `GET`   | `/api/statistiques/secteurs`             | client              | Tableau de bord US13 (voir section 6)                                            |


Codes d'erreur homogènes : `400` données invalides, `401` non authentifié ou session expirée, `403` rôle ou périmètre insuffisant, `404` ressource introuvable, `409` conflit d'état.

## 5. GeoJSON et index 2dsphere

Le standard GeoJSON impose l'ordre **\[longitude, latitude\]** (la longitude vient en premier, piège classique). Le schéma partagé `geojsonPoint` valide côté serveur, avant toute écriture :

- `type` doit valoir `"Point"` ;
- `coordinates` doit contenir exactement 2 nombres ;
- longitude dans \[-180, 180\], latitude dans \[-90, 90\].

Toute violation renvoie `400` avec un message explicite, jamais d'écriture en base.

Chaque collection géolocalisée (`Site`, `Intervention`) porte un index `{ location: "2dsphere" }` : MongoDB le requiert pour l'agrégation `$geoNear` (sinon l'erreur « unable to find index » est renvoyée). L'index calcule les distances sur la surface sphérique de la terre.

Vérification rapide :

```bash
curl -X POST http://localhost:3000/api/sites \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"name":"Test","secteur":"<id>","location":{"type":"Point","coordinates":[200,999]}}'
# → 400 : coordonnées invalides
```

## 6. Agrégations

### Recherche de proximité (US08, US09)

Le technicien doit être disponible et avoir une position déclarée. Le rayon `rayonKm` est un paramètre de requête, contraint entre 0,1 et 50 km (`400` sinon).

```js
const pipeline = [
  {
    $geoNear: {
      near: technicien.location,        // le point du technicien
      distanceField: "distance",        // distance calculée (mètres)
      maxDistance: rayonKm * 1000,
      minDistance: 100,                 // exclut les distances < 0,1 km
      query: { status: "a_prendre_en_charge" },
      spherical: true,
    },
  },
  { $limit: 5 },                         // les 5 plus proches maximum
];
```

`$geoNear` doit être la première étape du pipeline ; il trie automatiquement par distance croissante.

### Statistiques par secteur (US13)

```js
const pipeline = [
  { $match: { status: "terminee", closedAt: { $ne: null } } },
  {
    $group: {
      _id: "$secteur",
      total: { $sum: 1 },
      dureeMoyenneMinutes: {
        $avg: { $divide: [{ $subtract: ["$closedAt", "$createdAt"] }, 60000] },
      },
    },
  },
];
```

### Recette sur le jeu de données du seed

- Youssef (disponible, positionné à Rabat) : la recherche renvoie **5 interventions ouvertes triées par distance** ; une intervention ouverte à environ 87 km (Casablanca) est **exclue** au-delà du rayon de 50 km.
- Secteur CASA : **2 interventions clôturées (30 min et 90 min) + 1 ouverte = 3 au total, durée moyenne 60 min**.
- Les interventions d'un client n'apparaissent jamais dans l'espace de l'autre client.

## 7. Dépendances

Back-end (runtime) :


| Paquet         | Version  | Usage                                                           |
| -------------- | -------- | --------------------------------------------------------------- |
| `express`      | ^5.3.0   | Framework de l'API REST                                         |
| `mongoose`     | ^9.13.2  | ODM : schémas, validation, références, agrégations géospatiales |
| `jsonwebtoken` | ^9.0.3   | Émission et vérification des tokens JWT                         |
| `bcrypt`       | ^6.0.0   | Hachage des mots de passe (jamais stockés en clair)             |
| `cors`         | ^2.8.6   | Autorisation de l'origine du front-end                          |
| `dotenv`       | ^18.0.10 | Chargement des variables d'environnement                        |


Back-end (développement) : `nodemon` ^3.1.14 (redémarrage à chaud), `jest` (tests unitaires, dont un cas paramétré disponible / occupé).

Front-end : `react`, `react-dom`, `react-router-dom` (navigation et routes protégées), `leaflet` et `react-leaflet` (carte interactive), servis par Vite.

Aucune bibliothèque hors de celles autorisées par le cahier des charges n'est utilisée.

---

Projet réalisé dans le cadre d'une soutenance croisée (développement full-stack). Auteur : Aboubakr Ferd.