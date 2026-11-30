# Backend Express et API livres

## Emplacement et bibliothèques

`server.js` à la racine. Express assure le routage HTTP ; `node:path` construit les chemins de fichiers ; `node:crypto.randomUUID()` génère l'identifiant des livres. `Request.formData()` et `File` sont fournis par Node.js (version minimale déclarée : 22). Pas de Multer ni de base de données dans cette version.

Le serveur écoute le port `process.env.PORT` ou, par défaut, 3000.

## Routes

| Méthode et chemin | Rôle |
| --- | --- |
| `GET /`, `/index.html` | Page d'accueil |
| `GET /styles.css`, `/script.js` | CSS compilé et logique frontend |
| `GET /bootstrap/...` | Ressources Bootstrap depuis `node_modules/bootstrap/dist` |
| `GET /assets/...` | Illustrations locales |
| `GET /api/books` | Tableau JSON des livres partagés |
| `POST /api/books` | Réception du formulaire multipart |

Les six livres de démonstration se trouvent dans `script.js`, ils ne sont pas renvoyés par l'API.

## Réception multipart

```js
app.post('/api/books', express.raw({type: 'multipart/form-data', limit: '5mb'}), async (req, res) => {
    // Validation, lecture des données et réponse
});
```

Extrait interne :

```js
const request = new Request('http://localhost/api/books', {
    method: 'POST', headers: {'content-type': req.headers['content-type']}, body: req.body
});
const data = await request.formData();
```

`express.raw()` reçoit le corps sous forme de Buffer ; l'objet `Request` permet de l'analyser en FormData. L'URL utilisée pour construire cet objet ne déclenche aucune requête réseau supplémentaire.

## Contrôles effectués

- Corps multipart lisible et taille totale limitée à 5 Mo.
- Simulation Failure si le champ `simulateFailure` vaut `yes`.
- Titre, auteur et description non vides après `trim()`, maximum 150/150/1500 caractères.
- Couverture de type `File`, MIME `image/jpeg`, taille non nulle et au plus 2 Mio.
- Vérification des trois premiers octets JPEG (`FF D8 FF`). Ce n'est pas une validation exhaustive d'image.

## Réponses et stockage

Après validation, le serveur génère un UUID, encode les octets JPEG en Base64, crée un livre avec `id`, `title`, `author`, `description`, `image`, puis l'ajoute au début de `sharedBooks`.

- HTTP 201 : `{status: 'Success', book}`.
- HTTP 400 : `{status: 'Failure', message: '...'}` pour un formulaire incorrect ou un échec simulé.
- Middleware d'erreur : code de l'erreur ou 500 et un objet `Failure` (par exemple 413 si taille maximale dépassée).

`GET /api/books` renvoie le tableau des livres acceptés. Les images sont des Data URL intégrées au JSON. `sharedBooks` est un tableau en mémoire du processus : aucun fichier d'image n'est enregistré par le serveur, et tout disparaît au redémarrage.

## Limites avant mise en production

Pas de persistance serveur, pagination, authentification, autorisation, limite de nombre de livres ou protection anti-abus. L'API accepte des livres de tout client pouvant la joindre. Prévoir validation d'images renforcée, stockage durable et contrôles d'accès avant publication. Pour un frontend React sur une autre origine puis une WebView, prévoir URL d'API configurable, HTTPS et politique CORS adaptée.
