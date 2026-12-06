# BookSwap

BookSwap est une application de TP pour découvrir et partager des livres. Le frontend utilise React, Vite, Bootstrap et Sass. Express sert l’API du catalogue.

## Lancer le projet

Avec Node.js 22.12 ou supérieur, installer les dépendances avec `npm ci`. En développement, lancer `npm start` dans un terminal pour Express sur le port 3000, puis `npm run dev` dans un autre et ouvrir `http://localhost:5173`.

Pour vérifier le projet, lancer `npm test` et `npm run build`. Pour servir le build avec Express, lancer ensuite `npm start` et ouvrir `http://localhost:3000`.

## Préparer la présentation

- [Guide de révision du code actuel](docs/revision-finale/GUIDE-REVISION.md)
- [Mise en conformité Bootstrap, Sass et React](docs/revision-finale/MISE-EN-CONFORMITE.md)
- [Fiche de révision rapide](docs/revision-finale/FICHE-REVISION-RAPIDE.md)
- [Index de la documentation et des archives](docs/README.md)

La géolocalisation et la caméra s’utilisent sur localhost ou HTTPS. Les livres partagés sont conservés en mémoire dans le processus Express. Les photos locales restent dans le navigateur pour l’origine qui les a enregistrées. « Mes livres » et « Messages » sont des entrées de navigation réservées.
