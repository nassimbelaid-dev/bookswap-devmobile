# BookSwap — React, Bootstrap et Sass

Node.js 22.12 ou supérieur (22 LTS conseillé).

```sh
npm install
npm test
npm run build
```

Développement : deux terminaux, `npm start` (Express, port 3000) et `npm run dev` (Vite, port 5173). Ouvrir http://localhost:5173. En production locale, `npm run build` puis `npm start`, ouvrir http://localhost:3000.

Le thème SCSS est compilé automatiquement par Vite. Ne pas modifier les fichiers générés dans `dist/`. Les API navigateur exigent localhost ou HTTPS. Les livres partagés sont en mémoire ; localStorage est isolé par origine. La recherche est désormais active ; Mes livres et Messages restent des placeholders.

Voir [la documentation de migration React](docs/MIGRATION-REACT.md) pour les fonctions, les bibliothèques, les tests et la future intégration Ionic/Capacitor. Les documents historiques restent dans `docs/`.
