# BookSwap — Documentation de la migration React

> Archive de cette étape du projet. Pour travailler sur le code actuel, consulter la [documentation finale](../revision-finale/README.md).

**Version de référence :** `BookSwap-React.zip`, branche prévue `migration-react`, avant Ionic/Capacitor. Les chemins de code sont relatifs à la racine du projet. Les extraits sont issus du code livré ou volontairement raccourcis (signalés) pour faciliter l'apprentissage.

## Parcours de lecture

| Document | Ce que vous apprendrez |
|---|---|
| [01 — Migration et architecture](01-MIGRATION-ARCHITECTURE.md) | Avant/après, arborescence, responsabilités, démarrage, dépendances |
| [02 — Fondamentaux React](02-FONDAMENTAUX-REACT.md) | JSX, composants, props, état, effets, refs, hooks, rendu déclaratif |
| [03 — Catalogue et recherche](03-CATALOGUE-RECHERCHE.md) | Chargement, fusion, filtrage, rendu des livres |
| [04 — Géolocalisation](04-GEOLOCALISATION.md) | GPS, Nominatim, cache, promesses, cycle de vie |
| [05 — Caméra et profil](05-CAMERA-PROFIL.md) | Hook partagé, vidéo, canvas, permissions, factorisation |
| [06 — Modales et partage](06-MODALES-PARTAGE.md) | Bootstrap impératif, formulaire, FormData, traitement des réponses |
| [07 — Stockage local](07-STOCKAGE-LOCAL.md) | Clés, données, persistance, différences entre origines |
| [08 — Backend et Vite](08-BACKEND-VITE.md) | Routes, multipart, build, proxy, configuration |
| [09 — Design Sass](09-DESIGN-SASS.md) | Intégration du thème, compilation, responsive |
| [10 — Tests et évolution](10-TESTS-EVOLUTION.md) | Tests existants, limites et trajectoire Ionic |

## Lecture express avant présentation

React remplace la construction manuelle du DOM par des composants JSX pilotés par l'état. Les hooks isolent les comportements réutilisables ; les services contiennent les échanges avec les API et le stockage. Vite compile le JSX et Sass. Express conserve le contrat HTTP. Bootstrap conserve son rôle graphique et son module Modal. Le code utilise toujours les API du navigateur : aucune intégration Ionic ou Capacitor n'est réalisée à ce stade.

La [documentation historique](../ancienne-version/README.md) explique l'ancienne version, pas l'implémentation actuelle. Pour une modification future, partir du document React correspondant.
