# BookSwap — Série 2, thème Sass Indigo & Lime

## Lancement (Node.js 22 ou supérieur)

```bash
npm ci
npm run sass:build
npm start
```

Ouvrir http://localhost:3000. Pour personnaliser en continu, exécuter `npm run sass:watch` dans un second terminal. Modifier les fichiers de `scss/`, pas le CSS généré.

La documentation complète se trouve dans [docs/PERSONNALISATION-SASS.md](docs/PERSONNALISATION-SASS.md).

## Démonstration du TP

1. Autoriser la géolocalisation, puis recharger : le cache local évite un nouvel appel à Nominatim pendant 24 h. Supprimer `bookswap-location` du localStorage pour recommencer.
2. Cliquer sur **Partager un livre**, renseigner les champs, ouvrir la caméra, capturer une couverture.
3. Cocher **Simuler une réponse Failure** et partager : le formulaire reste ouvert. Décocher et partager : il se ferme et le livre apparaît.
4. Rouvrir le formulaire et réutiliser la photo locale. Ouvrir **Profil** pour démontrer la même fonction caméra.

Chrome/Edge sur localhost ou HTTPS est recommandé pour les API navigateur. Internet est nécessaire pour Nominatim et la police Google Fonts ; les couvertures de démonstration sont locales. Les livres envoyés sont conservés en mémoire pendant l'exécution du serveur ; la dernière photo locale de chaque type et la région sont conservées dans localStorage. Recherche et liens Mes livres/Messages non implémentés dans cette étape graphique.
