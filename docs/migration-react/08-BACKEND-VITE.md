# 08 — Backend Express, API HTTP et Vite

## Séparation du frontend et du backend

Avant, Express exposait `/bootstrap`, `/assets`, `/styles.css`, `/script.js` et `index.html` directement. Maintenant Vite sert le frontend au développement, transforme JSX et Sass, et Express sert les routes métier. Après build, `express.static(path.join(__dirname, 'dist'))` sert les fichiers générés. La route `/` renvoie 503 si le frontend compilé est absent. `server.js` reste CommonJS (`require`) ; `src/package.json` déclare `type: module` pour les modules JS du frontend et leurs tests. `vite.config.mjs` est un module ES.

## Configuration Vite

```js
const proxy = { '/api': 'http://localhost:3000' };
export default defineConfig({
  plugins: [react()],
  base: './',
  css: { preprocessorOptions: { scss: {
    loadPaths: ['node_modules'], quietDeps: true, silenceDeprecations: ['import']
  } } },
  server: { port: 5173, strictPort: true, proxy },
  preview: { port: 4173, strictPort: true, proxy }
});
```

`react()` active le support JSX et Fast Refresh. `base: './'` demande des chemins relatifs pour les ressources générées ; utile pour envisager un déploiement embarqué. `loadPaths` permet de résoudre les imports Sass de Bootstrap. `strictPort` refuse un autre port si le port demandé est occupé. Le script `npm run dev` lie Vite à localhost.

En développement, le navigateur appelle `/api/books` sur 5173 ; le proxy le transmet à Express sur 3000, sans que le navigateur ait besoin de gérer une requête cross-origin. `npm run preview` sert le build sur 4173 et dispose aussi de ce proxy. En production locale, Express sert frontend et API sur la même origine.

## Services frontend

`src/services/books.js` centralise les appels. `fetchBooks()` vérifie le statut HTTP et retourne le JSON. `shareBook(data)` transmet FormData et ne retourne le livre qu'après `Success`. Les deux ont un timeout de 15 s via `AbortSignal.timeout`. `apiBase` est lu dans `import.meta.env?.VITE_API_URL` et débarrassé du slash final. Sans configuration, les URLs sont relatives. Les variables `VITE_*` sont visibles dans le frontend compilé : aucun secret ne doit y être placé.

## Contrat des routes (inchangé)

| Méthode | Chemin | Résultat |
|---|---|---|
| GET | `/api/books` | JSON tableau de livres partagés en mémoire |
| POST | `/api/books` | 201 `{status: 'Success', book: {...}}` ou erreur `{status: 'Failure', message: '...'}` |

Le GET ne renvoie pas les six exemples (ils sont dans `src/data/books.js`). Le POST attend multipart : title, author, description, cover (JPEG), simulateFailure facultatif. `express.raw({type: 'multipart/form-data', limit: '5mb'})` récupère le corps brut ; `new Request(...).formData()` de Node le parse, sans multer. Un échec simulé renvoie HTTP 400 avant la validation métier. Les textes sont trimés et limités à 150/150/1500 caractères ; cover doit être un `File` JPEG non vide de 2 Mio maximum, avec préfixe FF D8 FF. Ce contrôle de signature n'est pas un décodage complet de l'image. Le test actuel utilise un JPEG minimal factice, pas une vraie photo.

Le serveur crée un UUID via `randomUUID`, transforme les octets en Data URL et ajoute le livre en tête de `sharedBooks`. Les erreurs de parsing renvoient 400 ; le middleware d'erreur général renvoie un statut associé à l'erreur ou 500 avec `Failure`.

## Testabilité : changement du serveur

```js
if (require.main === module) app.listen(PORT, () => console.log(`Serveur lancé sur http://localhost:${PORT}`));
module.exports = app;
```

L'import du module dans un test ne lance plus automatiquement un port fixe. `tests/api.test.mjs` ouvre l'application sur un port libre et la ferme après le test. Pas de changement métier dans la route de partage.

## Limites avant Ionic

Pas d'authentification, de DB, de CORS configuré, d'upload disque, ni de pagination. Le tableau et les images base64 grossissent en mémoire. Sur smartphone, localhost désigne le smartphone, pas le PC ; il faudra une URL backend accessible, configurer CORS selon l'origine WebView, gérer HTTPS et tester le réseau. Le proxy Vite ne fait pas partie de l'application mobile compilée. `VITE_API_URL` prépare cette évolution mais ne la réalise pas encore.
