# Migration React — BookSwap

## Lancement

Node.js 22.12+ (22 LTS conseillé). Après la migration, `npm install` met à jour le lockfile (nouveaux paquets React/Vite). Puis ouvrir deux terminaux :

```sh
npm start
```

```sh
npm run dev
```

Navigateur : http://localhost:5173. Le proxy Vite transfère `/api` à Express sur le port 3000. Pour le build : `npm run build`, puis `npm start` et http://localhost:3000. `npm test` lance les tests Node. Après modification de SCSS, Vite recompile automatiquement.

## Bibliothèques

- `react` : composants, props, état et hooks.
- `react-dom` : `createRoot` monte l'application dans `#root`.
- `vite` et `@vitejs/plugin-react` : compilation JSX/SCSS, serveur de développement et actualisation à chaud.
- `bootstrap` : grille, formulaires, modales, styles compilés avec le Sass existant. Le module `bootstrap/js/dist/modal` gère la visibilité, le focus, le fond et les animations des modales.
- `sass` : même design system Indigo & Lime, variables et mixins conservés.
- `express` : mêmes routes GET/POST `/api/books` et service du build `dist/`.

## Architecture

| Fichier | Rôle |
|---|---|
| `index.html`, `src/main.jsx` | Racine et montage React |
| `src/App.jsx` | Composition, recherche et coordination des modales |
| `src/components/` | Header, Hero, Catalogue, BookCard, CameraPanel, ShareModal, ProfileModal |
| `src/hooks/useBooks.js` | Catalogue en état, lecture API et ajout sans doublon |
| `src/hooks/useLocation.js` | Etat de géolocalisation et effet au montage |
| `src/services/location.js` | GPS, Nominatim, cache 24h, requête mutualisée |
| `src/services/storage.js` | Accès localStorage tolérant les erreurs |
| `src/hooks/useCamera.js` | Flux vidéo, canvas, capture JPEG, restauration et nettoyage |
| `src/hooks/useBootstrapModal.js` | Adaptateur React/Bootstrap, événements de fermeture |
| `src/services/books.js` | Fetch GET et POST multipart, traitement Success/Failure |
| `src/data/books.js` | Six livres de démonstration |
| `public/assets/` | Couvertures locales copiées par Vite |
| `scss/` | Thème Sass inchangé, importé par `src/main.jsx` |
| `server.js` | Express, API et build statique |
| `tests/` | Cache et contrat API |

## Principales décisions

- JSX et `className` remplacent le HTML dynamique. `useState` déclenche le rendu et `map` crée les cartes, au lieu de `createElement` et `innerHTML`. La recherche titre/auteur filtre l'état en temps réel.
- `useEffect` lance le chargement du catalogue et de la localisation ; son nettoyage empêche les mises à jour après démontage. Le service vérifie le cache avant le GPS et Nominatim.
- `useRef` conserve les objets DOM vidéo/canvas et le MediaStream. `useCamera` est appelé deux fois avec clés et caméras différentes ; les captures sont JPEG, côté long limité à 640 px. Le hook stoppe les pistes au masquage/démontage et ignore une autorisation tardive.
- Le formulaire crée `FormData` avant désactivation des champs, ajoute le Blob et ferme seulement après réponse HTTP valide et `Success`. En cas d'échec, la saisie reste présente. Une fermeture manuelle reste possible hors envoi.
- Les anciennes clés `bookswap-location`, `bookswap-cover`, `bookswap-profile` sont conservées. Attention : le navigateur isole localStorage par origine (port 5173 différent de 3000).
- Les livres envoyés restent en mémoire serveur. Mes livres et Messages sont encore des liens de démonstration. Pas d'authentification ni de base de données.

## Validation manuelle

1. Vérifier le design sur mobile/desktop et les six couvertures. Filtrer par titre/auteur.
2. Autoriser GPS, vérifier le menu, recharger sur la même origine : pas de nouveau géocodage avant 24h.
3. Capturer une photo de couverture ; confirmer le canvas. Cocher Failure, envoyer, vérifier que la modale reste ouverte. Décocher et envoyer : fermeture et nouvelle carte.
4. Rouvrir, restaurer la couverture locale ; ouvrir Profil et vérifier la réutilisation. Fermer pendant la permission caméra : aucun flux ne doit rester actif.
5. Recharger : les livres acceptés restent visibles tant que le serveur tourne. Tester également sans réseau et permissions refusées.

Les documents TP/Sass antérieurs décrivent la version `personnalisation-sass` (ancien script.js, ancien styles.css). Ce document fait référence pour leurs nouveaux emplacements. Le code n'intègre pas encore Ionic ni Capacitor. `VITE_API_URL` permet une URL backend distincte plus tard ; il faudra configurer CORS et HTTPS pour un vrai appareil et les permissions/plugins natifs. La caméra réelle et le rendu du build sont à tester sur la machine de développement ; le registre npm n'était pas accessible dans l'environnement de préparation.
