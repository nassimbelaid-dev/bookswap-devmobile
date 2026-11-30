# Architecture de BookSwap

## Objectif

Application web de démonstration pour découvrir et partager des livres, développée dans le cadre des TP de développement mobile. La version actuelle utilise JavaScript natif et Bootstrap personnalisé avec Sass. Elle n'utilise pas encore React, Ionic ni Capacitor.

## Organisation

```text
BookSwap-Sass/
├── index.html             # Interface et modales
├── script.js              # Logique frontend et appels API
├── server.js              # Serveur Express et réception des livres
├── package.json           # Dépendances et scripts npm
├── package-lock.json      # Versions verrouillées
├── styles.css             # CSS généré
├── scss/
│   ├── main.scss          # Imports Bootstrap et thème
│   ├── _variables.scss    # Variables de design
│   ├── _layout.scss       # Structure et responsive
│   └── _components.scss   # Styles des composants
├── assets/covers/         # Six illustrations SVG locales
└── docs/                  # Documentation
```

## Technologies utilisées

| Technologie | Rôle |
| --- | --- |
| HTML5 | Structure, formulaires, vidéo et canvas |
| JavaScript natif | Événements DOM, logique, appels réseau et API navigateur |
| Bootstrap (`^5.3.9` déclaré) | Grille, navbar, modales, formulaires et utilitaires |
| Sass (`^1.108.2` déclaré, devDependency) | Compilation et personnalisation Bootstrap |
| Express (`^5.3.0` déclaré) | Serveur HTTP, ressources statiques et API livres |
| Node.js (22 minimum déclaré) | Exécution du serveur, Request/FormData, UUID |
| Nominatim / OpenStreetMap | Service externe de géocodage inverse |
| Google Fonts | Plus Jakarta Sans avec police système de secours |

Les API navigateur (Geolocation, MediaDevices, Canvas, Web Storage, Fetch) ne sont pas des bibliothèques npm. Nominatim est un service HTTP externe. Les versions exactes des paquets sont dans `package-lock.json`.

## Flux de fonctionnement

```text
Navigateur : index.html + script.js + styles.css
    ├── API navigateur : GPS, caméra, canvas, localStorage
    ├── HTTPS vers Nominatim : coordonnées → région/pays
    └── HTTP(S) vers Express : GET/POST /api/books
                                  └── Tableau sharedBooks en mémoire
```

Le frontend et le backend sont servis par Express sur la même origine. Les appels `/api/books` sont donc relatifs et ne nécessitent pas de configuration CORS dans cette architecture.

## Démarrage

```bash
npm ci
npm run sass:build
npm start
```

Ouvrir `http://localhost:3000`. Pour modifier le design : `npm run sass:watch` dans un second terminal. Ne pas modifier directement `styles.css`.

## Périmètre actuel

Catalogue de démonstration, partage de livres avec couverture, photo de profil locale, géolocalisation avec cache. La recherche, les liens Mes livres et Messages n'ont pas de logique métier. Pas d'authentification, de base de données ni de comptes utilisateurs.
