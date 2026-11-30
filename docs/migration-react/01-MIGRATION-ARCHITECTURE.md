# 01 — Migration et architecture

## Objectif

Transformer le frontend HTML/JavaScript classique en frontend React sans réécrire le backend ni abandonner le thème Indigo & Lime. Ce découpage doit faciliter la migration suivante vers Ionic, mais ne constitue pas encore une application native.

## Avant / après

| Version Sass | Version React | Raison |
|---|---|---|
| `index.html` contient toute la page | `index.html` contient `#root`, `src/App.jsx` assemble les composants | Séparer les responsabilités visuelles |
| `script.js` : `displayBooks()` crée des nœuds DOM | `App.jsx`, `Catalogue.jsx`, `BookCard.jsx`, `useBooks.js` | Rendu déclaratif et état réactif |
| `script.js` : `setLocationMenuItem()` écrit dans le DOM | `services/location.js` retourne un libellé, `useLocation.js` gère l'état, `Header.jsx` affiche | Séparer calcul, cycle de vie et interface |
| `setupCamera()` sélectionne et modifie les éléments | `useCamera()` + `CameraPanel.jsx` | Factorisation logique et graphique |
| Écouteurs `submit`, `click` | Props `onSubmit`, `onClick`, `onChange` | Relier événements et état React |
| `bootstrap.Modal` global | Import ciblé dans `useBootstrapModal.js` | Encapsuler une API impérative |
| `styles.css` compilé à la main | Import `scss/main.scss` dans `src/main.jsx` | Compilation Vite automatique |
| `assets/` | `public/assets/` | Vite copie les ressources statiques dans le build |
| Express sert chaque fichier HTML/CSS/JS | Vite sert le frontend en développement ; Express sert `dist/` après build | Séparation frontend/backend |
| Recherche visuelle sans filtrage | Filtrage titre/auteur dans `App.jsx` | Fonctionnalité nouvelle |

## Organisation actuelle

```text
BookSwap/
├── index.html                 # point d'entrée HTML
├── src/
│   ├── main.jsx               # montage React + import Sass
│   ├── App.jsx                # coordination générale
│   ├── components/            # 7 composants visuels
│   ├── hooks/                 # 4 hooks personnalisés
│   ├── services/              # books.js, location.js, storage.js
│   ├── data/books.js          # catalogue de démonstration
│   └── package.json           # type: module pour les fichiers JS de src
├── public/assets/covers/      # 6 couvertures SVG
├── scss/                      # thème Bootstrap conservé
├── server.js                  # Express (CommonJS)
├── vite.config.mjs            # configuration Vite
├── tests/                     # tests Node
├── package.json               # scripts et dépendances
└── docs/                      # documentation
```

Les composants expriment *ce qui doit être affiché*. Les hooks encapsulent l'état et les effets propres à une fonctionnalité. Les services exécutent les opérations techniques sans dépendre de React. `App` possède l'état de recherche et orchestre les composants. Le backend contrôle les données reçues.

```mermaid
flowchart TD
  A[index.html] --> B[main.jsx]
  B --> C[App.jsx]
  B --> S[SCSS Bootstrap]
  C --> H[Header / Hero / Catalogue / BookCard]
  C --> M[ShareModal / ProfileModal]
  C --> L[useLocation / useBooks]
  M --> K[useCamera / useBootstrapModal]
  L --> V[Services]
  K --> N[API navigateur / stockage / Bootstrap]
  V --> E[Express ou Nominatim ou localStorage]
```

## Bibliothèques déclarées dans package.json

| Dépendance | Version déclarée | Rôle |
|---|---|---|
| react | ^19.2.0 | JSX, composants et hooks |
| react-dom | ^19.2.0 | Montage dans le DOM |
| bootstrap | ^5.3.9 | CSS, grille, formulaires et module Modal |
| express | ^5.3.0 | API HTTP et service du build |
| sass | ^1.108.2 | Compilation SCSS |
| vite | ^7.0.0 | Serveur de développement et build |
| @vitejs/plugin-react | ^5.0.0 | Transformation JSX et Fast Refresh |

Les versions sont celles déclarées dans l'archive et non une garantie de disponibilité sur npm. Le lockfile livré n'a pas encore été régénéré pour React ; exécuter `npm install` et commiter le lockfile obtenu. Pas de Redux, React Router, Axios ni Ionic dans cette version. Les APIs `fetch`, `FormData`, `localStorage`, `navigator.geolocation`, `navigator.mediaDevices` et Canvas sont natives au navigateur, pas des dépendances npm.

## Lancement

Node >= 22.12 selon `engines`. `npm install`, puis `npm start` dans un terminal et `npm run dev` dans un autre. Ouvrir `http://localhost:5173`. `npm test` exécute les tests Node et `npm run build` produit `dist/`. Pour tester le build via Express, démarrer `npm start` puis ouvrir `http://localhost:3000`.

## Ce qui est conservé

Les règles du formulaire et du backend, les trois clés localStorage, le cache 24 h, la caméra JPEG et les classes du thème sont préservés. Les six livres sont toujours des exemples statiques, et les livres partagés restent en mémoire serveur. Les entrées Mes livres et Messages ne sont pas encore de vraies fonctionnalités.
