# 10 — Validation, limites et migration Ionic

## Tests automatisés présents

`npm test` exécute `node --test` (bibliothèque standard Node, sans Jest/Vitest). Les tests n'exigent pas de navigateur pour les services ; le test HTTP exige Express et une version Node compatible.

| Fichier / scénario | Ce qui est contrôlé |
|---|---|
| location.test.mjs — cache valide | Retour direct du libellé sans GPS ni réseau |
| location.test.mjs — cache expiré, futur ou malformé | Rejet des timestamps et JSON invalides |
| location.test.mjs — stockage indisponible | Wrappers retournent null/false |
| location.test.mjs — cache expiré + concurrence | GPS et fetch simulés, une seule requête pour deux appels, nouveau cache |
| api.test.mjs — partage | HTTP 400 en échec simulé/sans photo, HTTP 201 en succès, GET contient l'UUID |

Les tests remplacent `localStorage` par une Map et simulent navigator et fetch pour la localisation. Le test API ouvre Express sur un port libre, utilise FormData et un Blob JPEG factice, puis ferme le serveur. Le test n'atteste pas la validité d'une image complète. Ces cinq cas ne testent pas directement le rendu React, le hook caméra ou la fermeture des modales.

## Checklist locale

- [ ] `npm install` actualise le lockfile avec React/Vite ; `npm test` réussit.
- [ ] `npm run build` génère `dist/` sans erreur ; tester via `npm start` au port 3000.
- [ ] En développement, les deux serveurs fonctionnent (5173 / 3000).
- [ ] Les six cartes et la recherche titre/auteur fonctionnent, 1/2/3 colonnes selon écran.
- [ ] La géolocalisation affiche une région/pays, le cache évite le réseau à la réouverture sur la même origine.
- [ ] Autoriser/refuser la caméra ; tester l'arrêt pendant une permission tardive.
- [ ] Capture et restauration dans les deux modales, avec/sans sauvegarde de couverture.
- [ ] Simuler Failure : conserver saisie et modale ; Success : ajouter carte et fermer.
- [ ] Recharger sans arrêter Express : retrouver le livre ; arrêter puis redémarrer : constater la perte des livres partagés.
- [ ] Vérifier mobile, clavier, focus, contraste et police de secours.

Le précédent travail de migration a signalé un blocage d'accès au registre npm : la compilation React complète et le test navigateur/caméra n'étaient pas confirmés dans cet environnement. Cette réorganisation documentaire n'exécute pas un nouveau build ni les tests matériels. La présence de tests dans l'archive n'est pas une preuve de leur exécution sur la machine de l'utilisateur.

## Limites de la version actuelle

| Sujet | Limite |
|---|---|
| Navigation | Mes livres et Messages sont des placeholders ; aucun routeur |
| Persistance | Livres en RAM serveur ; photos en localStorage |
| Erreurs | Le chargement catalogue masque l'erreur HTTP, pas d'état loading dédié |
| Sécurité | Pas de comptes/authentification, validation image superficielle |
| Localisation | Cache par origine, pas de rafraîchissement automatique en page ouverte |
| Réseau | Pas de CORS pour un backend sur une autre origine |
| Tests | Pas de tests DOM/React ni de test caméra réel |

## Trajectoire proposée (non implémentée)

1. Valider et commiter la version React sur `migration-react`.
2. Créer `integration-ionic` à partir de React validé. Intégrer Ionic React pour la navigation et les composants mobiles si cela correspond au TP ; éviter de mélanger deux systèmes UI sans choix clair. Conserver les services et la logique métier. Adapter les tokens de thème et éventuellement remplacer `useBootstrapModal` si les modales deviennent Ionic.
3. Créer `integration-capacitor` après validation Ionic. Configurer Capacitor, `webDir: 'dist'` si la sortie Vite reste identique, puis ajouter Android/iOS selon l'environnement. Tester WebView et permissions. Un plugin natif de géolocalisation ou caméra peut remplacer les API web selon les besoins. Le plugin Camera ne garantit pas le même aperçu vidéo/canvas personnalisé : adapter l'interface si nécessaire.
4. Configurer l'API externe accessible depuis le téléphone (HTTPS et CORS), et le stockage natif si nécessaire. Valider sur matériel réel. iOS nécessite normalement macOS et Xcode pour la compilation native.

Ionic fournit surtout les composants UI et la navigation ; Capacitor embarque le frontend web compilé et fournit des ponts vers les API natives. Express reste un serveur indépendant. Aucun de ces deux écosystèmes n'est installé dans le code React examiné.

## Réponse courte pour le professeur

« Nous avons conservé le contrat serveur et le design Sass. React remplace le script monolithique par des composants, hooks et services. Les tests isolent les règles du cache et du partage. Le frontend Vite est prêt à être adapté à une WebView, mais l'intégration Ionic/Capacitor et les tests sur téléphone restent à réaliser. »
