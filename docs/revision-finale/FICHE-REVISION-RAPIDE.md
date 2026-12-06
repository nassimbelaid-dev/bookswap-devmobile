# Fiche de révision rapide

[Guide complet](GUIDE-REVISION.md) · [Résultats des vérifications](MISE-EN-CONFORMITE.md#validation)

## Le projet en une minute

BookSwap affiche un catalogue React, filtre les livres par titre ou auteur, indique une région et un pays, capture une photo de profil ou de couverture et publie un livre via Express. Les exemples sont locaux, les publications sont en mémoire côté serveur et les photos enregistrées sont dans localStorage.

## Les repères à connaître

| Sujet | Phrase à retenir |
| --- | --- |
| Rendu | `index.html` fournit `#root`. `main.jsx` charge le SCSS et exécute `createRoot(...).render(<App />)`. |
| React | Props et `children` descendent. Les callbacks transmettent les actions. `useState` déclenche un rendu, `useRef` conserve une valeur mutable et `useEffect` synchronise avec l’extérieur. |
| Modales | `forwardRef` et `useImperativeHandle` exposent `show()`. Bootstrap gère les transitions et le focus dans le dialogue. `hidden.bs.modal` réinitialise puis redonne le focus. |
| Bootstrap | La grille comporte 12 colonnes. `row-cols-1 row-cols-sm-2 row-cols-lg-3` produit respectivement 1, 2 et 3 cartes par rangée. |
| Responsive | Seuils utilisés à 576, 768 et 992 px. Le formulaire passe à deux colonnes à 576, l’illustration apparaît à 768 et la navbar se déploie à 992. |
| Sass | Tokens BookSwap → valeurs Bootstrap `!default` → enrichissement des maps → composants et utilitaires → règles spécifiques. |
| Caméra | `getUserMedia` produit le flux. `drawImage` copie une image vers Canvas. On limite le côté le plus long à 640 px. Les pistes sont ensuite arrêtées. |
| Stockage | Data URL JPEG dans localStorage, Blob JPEG dans FormData. Le stockage navigateur dépend de l’origine. |
| Localisation | Cache valide 24 h. Sinon coordonnées, Nominatim puis libellé. `pending` mutualise un appel concurrent. |
| HTTP | GET retourne les partages. POST multipart reçoit les champs et le JPEG, puis répond en JSON. 201 et Success ajoutent la carte, 400 et Failure affichent l’erreur. |
| Vite et Express | Vite développe et compile. Express reçoit les requêtes API et peut servir `dist/`. Le proxy `/api` de Vite cible le port 3000. |

## Séquence de démonstration

1. Lancer `npm ci`, puis `npm start` et `npm run dev` dans deux terminaux. Ouvrir `http://localhost:5173`.
2. Réduire la fenêtre, ouvrir le menu et expliquer `navbar-expand-lg`. Ajuster la largeur pour montrer les colonnes.
3. Rechercher « Orwell », puis saisir une valeur absente du catalogue et expliquer le filtre de `App.jsx`.
4. Dans Profil, capturer une photo puis fermer et rouvrir le dialogue. Identifier `bookswap-profile` dans le stockage local.
5. Ouvrir le formulaire de partage, saisir un titre, un auteur et une description, puis capturer une couverture. Cocher la simulation et montrer l’échec. Décocher, réussir l’envoi et observer la nouvelle carte.
6. Dans l’onglet Réseau, expliquer la réponse `POST /api/books` et le `GET` au rechargement. Relier le résultat à `onShared(book)` et `mergeBooks`.

**À savoir expliquer dans le code.** Pourquoi `generation.current` invalide une acquisition tardive, pourquoi `setBooks` reçoit une fonction et pourquoi `map.merge` doit précéder la génération des variantes Bootstrap.
