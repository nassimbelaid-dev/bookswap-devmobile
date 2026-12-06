# Guide de révision BookSwap

[Sommaire des documents](README.md) · [Mise en conformité](MISE-EN-CONFORMITE.md) · [Fiche express](FICHE-REVISION-RAPIDE.md)

## 1. Présentation du projet

BookSwap est une application de TP consacrée à l’échange de livres. Elle affiche six livres de démonstration, ajoute les publications reçues d’Express et filtre le catalogue par titre ou auteur. Le navigateur peut afficher la région et le pays de l’utilisateur. Deux modales permettent de capturer une photo de profil et de partager un livre avec une couverture. Les entrées « Mes livres » et « Messages » sont des emplacements de navigation avec `href="#"`.

| Technologie | Rôle dans le projet |
| --- | --- |
| React 19 et React DOM | Composants, états, événements, rendu du catalogue et montage dans le DOM. |
| Bootstrap 5.3 | Composants CSS, grille, utilitaires et contrôleur JavaScript des modales. |
| Sass et fichiers SCSS | Compilation du thème Bootstrap et règles graphiques propres à BookSwap. |
| Vite | Serveur de développement, transformation de JSX et SCSS, proxy et préparation du build. |
| Node.js et npm | Exécution des outils et du serveur, installation des dépendances et lancement des scripts. |
| Express | API de livres et service des fichiers compilés. |
| API navigateur | Geolocation, MediaDevices, Canvas, Fetch, FormData et localStorage. |
| Nominatim | Géocodage inverse, des coordonnées vers un libellé. |

```mermaid
flowchart LR
    UI["Interface React et Bootstrap"] -->|GET ou POST /api/books| EX["Express et livres en mémoire"]
    UI -->|Coordonnées| NOM["Nominatim"]
    UI -->|Photos JPEG et cache| LS["localStorage"]
    CAM["Caméra"] --> VID["Élément video"]
    VID --> CAN["Canvas"]
    CAN --> UI
```

## 2. Architecture des fichiers

```text
BookSwap/
├── index.html
├── package.json / package-lock.json
├── vite.config.mjs
├── server.js
├── README.md
├── public/assets/covers/                 6 couvertures SVG
├── scss/
│   ├── main.scss
│   ├── _variables.scss
│   ├── _layout.scss
│   └── _components.scss
├── src/
│   ├── package.json
│   ├── main.jsx
│   ├── App.jsx
│   ├── components/                      7 composants détaillés ci-dessous
│   ├── hooks/                           4 hooks
│   ├── services/                        3 services
│   └── data/books.js
├── tests/
│   ├── api.test.mjs
│   └── location.test.mjs
└── docs/
    ├── README.md
    ├── ancienne-version/
    ├── migration-react/
    └── revision-finale/
        ├── README.md
        ├── GUIDE-REVISION.md
        ├── MISE-EN-CONFORMITE.md
        └── FICHE-REVISION-RAPIDE.md
```

`node_modules/` contient les dépendances installées et `dist/` les fichiers générés. Git ignore ces deux dossiers.

| Fichier | Rôle, contenu et interactions |
| --- | --- |
| `index.html` | Indique la langue et la viewport, charge la police et définit le point de montage `#root`. Le script module lance `main.jsx`. |
| `package.json` et `package-lock.json` | Déclarent le moteur Node, les scripts et les dépendances. Le verrou enregistre les versions résolues pour `npm ci`. |
| `src/package.json` | Déclare `"type":"module"` pour les fichiers JS sous `src/`. Les tests peuvent importer les services, tandis que `server.js` à la racine utilise CommonJS. |
| `vite.config.mjs` | Configure le plugin React, la base relative, la résolution Sass et le proxy en développement ou prévisualisation. |
| `src/main.jsx` | Importe le thème et monte `<App />` via `createRoot` de React DOM. |
| `src/App.jsx` | Orchestration. Appelle `useBooks` et `useLocation`, conserve la saisie, filtre les livres et transmet les commandes aux enfants. |
| `components/Header.jsx` | `Header({ location, locationAttribution, onProfile })` affiche le menu et la localisation. L’état `expanded` contrôle `show`. |
| `components/Hero.jsx` | `Hero({ onShare })` affiche l’introduction, le SVG décoratif et le bouton de partage. |
| `components/Catalogue.jsx` | `Catalogue({ children, query, onQueryChange })` rend la recherche contrôlée, la grille et les enfants transmis par `App`. La référence à l’input permet à la loupe d’y remettre le focus. |
| `components/BookCard.jsx` | `BookCard({ book })` affiche couverture, titre, auteur et description à partir d’un objet issu des données ou de l’API. |
| `components/CameraPanel.jsx` | `CameraPanel({ camera, label, disabled, children })` relie les commandes et les références vidéo/Canvas exposées par `useCamera`. Les deux modales partagent ce panneau. |
| `components/ProfileModal.jsx` | `ProfileModal` instancie la caméra avant, associe les événements Bootstrap à la restauration et au nettoyage, puis expose `show()` à `App`. |
| `components/ShareModal.jsx` | `ShareModal({ onShared }, ref)` gère le formulaire et `submit(event)`, instancie la caméra arrière et envoie le résultat à `App` après succès. |
| `hooks/useBooks.js` | `useBooks()` initialise et synchronise les livres. `mergeBooks(current, incoming)` crée un tableau et déduplique les identifiants. |
| `hooks/useLocation.js` | `useLocation()` expose un objet d’affichage avec `label` et, après succès, `attribution`. Il appelle le service de localisation et traite les erreurs. |
| `hooks/useBootstrapModal.js` | `useBootstrapModal({ onHide, onHidden, onShown } = {})` instancie le plugin Modal, relie ses événements au cycle de vie de l’interface et fournit `elementRef`, `show` et `hide`. |
| `hooks/useCamera.js` | `useCamera({ storageKey, facingMode, shouldSave })` coordonne acquisition, capture, arrêt, restauration et conversion JPEG avec les API navigateur. |
| `services/location.js` | `cachedLocation`, `getUserLocation`, `getAddress`, `setLocationMenuItem` et `loadLocationMenuItem` traitent GPS, réseau et cache via `storage.js`. |
| `services/books.js` | `fetchBooks()` lit le catalogue partagé et `shareBook(data)` vérifie la réponse HTTP et métier après un envoi multipart. |
| `services/storage.js` | `readLocal(key)` et `saveLocal(key, value)` encapsulent les exceptions possibles de localStorage. |
| `data/books.js` et `public/assets/covers/` | `demoBooks` fournit six objets de départ et référence les SVG locaux. Vite copie `public/` dans `dist/`. |
| `scss/main.scss` | Assemble Bootstrap et BookSwap dans l’ordre requis par Sass. |
| `scss/_variables.scss` | Déclare le thème injecté avant les valeurs par défaut de Bootstrap. |
| `scss/_layout.scss` | Définit les dimensions et la composition spécifiques du header, du hero et de la recherche. |
| `scss/_components.scss` | Définit les finitions des cartes, modales, formulaires, contrôles et aperçus caméra. |
| `server.js` | Construit et exporte l’application Express. Regroupe routes, validations et service de `dist/`. Le tableau `sharedBooks` vit dans le processus. |
| `tests/api.test.mjs` | Démarre Express sur un port temporaire et vérifie les réponses POST et GET par HTTP. |
| `tests/location.test.mjs` | Simule stockage, GPS et réseau pour vérifier le cache et la mutualisation. |

## 3. Du démarrage à l’affichage

Vérifier `node -v` et `npm -v`. Le projet déclare Node.js **22.12 ou supérieur**.

| Commande | Effet |
| --- | --- |
| `npm ci` | Installe les versions verrouillées de façon reproductible. |
| `npm install` | Installe les dépendances et peut mettre à jour le verrou. |
| `npm start` | Exécute `node server.js`. Express écoute sur 3000 par défaut et expose l’API. |
| `npm run dev` | Démarre Vite sur `http://localhost:5173`. Garder Express ouvert dans un second terminal. |
| `npm test` | Exécute `node --test` et découvre les suites du dossier `tests/`. |
| `npm run build` | Exécute `vite build` et produit `dist/`. |
| `npm run preview` | Prévisualise le build sur `http://localhost:4173`. Express reste nécessaire pour le proxy API. |

1. En développement, Vite renvoie `index.html` et transforme les modules à la demande. Le plugin React transforme JSX en instructions que JavaScript peut exécuter. Une sauvegarde peut déclencher une mise à jour de module et le rafraîchissement React.
2. L’attribut `type="module"` fait charger `/src/main.jsx`. L’import de `../scss/main.scss` déclenche la compilation Sass. Vite applique le CSS en développement et émet un fichier CSS référencé par le HTML après le build.
3. React DOM trouve `#root` et rend `App`. Les données de démonstration alimentent le premier rendu. Après le montage, les effets chargent la liste distante et la localisation.
4. Une requête relative `/api/books` arrive sur la même origine du point de vue du navigateur. Vite la transmet à `http://localhost:3000` grâce à `server.proxy` ou `preview.proxy`. Le port Express et cette cible doivent correspondre.
5. En exécution locale du build, lancer `npm run build`, puis `npm start` et ouvrir `http://localhost:3000`. Express sert le HTML et les ressources générées ainsi que l’API. Les noms d’assets du build sont calculés par Vite. Le service React accepte une base `VITE_API_URL` injectée à la compilation. Par défaut, il appelle l’origine courante.

```jsx
// src/main.jsx
createRoot(document.getElementById('root')).render(<App />);
```

`createRoot` crée la racine React pour un élément DOM. `render(<App />)` confie à React le contenu situé sous cet élément.

## 4. React dans BookSwap

### Composants fonctionnels, JSX et classes

Une fonction composant reçoit des propriétés et retourne du JSX. Son nom commence par une majuscule. Le JSX utilise `className` pour produire l’attribut HTML `class`, et `{expression}` pour intégrer une valeur. Les événements utilisent des fonctions, par exemple `onClick={onShare}`. Les classes donnent les instructions graphiques à Bootstrap et Sass.

```jsx
// BookCard.jsx
<h3 className="card-title h5 text-primary">{book.title}</h3>
```

Ici `h3` donne le niveau sémantique du titre et `h5` donne la taille Bootstrap. La valeur de `book.title` devient du texte rendu par React.

### Props, children, communication et clés

Les props descendent du parent vers les enfants. `children` représente ce qu’on place entre l’ouverture et la fermeture d’un composant. Une fonction transmise en prop permet à un enfant de signaler une action. Les clés stables permettent à React de reconnaître les cartes d’une liste réordonnée.

```jsx
// App.jsx
<Catalogue query={query} onQueryChange={setQuery}>
  {visible.map(book => <BookCard key={book.id || book.title} book={book} />)}
  {!visible.length && <p className="w-100 text-body-secondary">Aucun livre trouvé.</p>}
</Catalogue>
```

`Catalogue` reçoit la saisie et le setter de `App`. Il reçoit également les cartes en `children`. Une condition `&&` affiche le texte lorsque la liste est vide. Les livres distants utilisent un UUID et les six exemples utilisent leur titre.

### useState, rendu et événements

```jsx
// App.jsx
const [query, setQuery] = useState('');
const needle = query.trim().toLocaleLowerCase('fr');
const visible = books.filter(book => `${book.title} ${book.author}`.toLocaleLowerCase('fr').includes(needle));
```

`useState` conserve une valeur entre les rendus. `onChange` transmet `event.target.value` à `setQuery`, qui demande un rendu. La liste filtrée est recalculée à partir des livres et de la saisie. Un champ contrôlé reçoit sa valeur de React. La liste filtrée reste une donnée dérivée.

### useEffect et hooks personnalisés

```js
// useBooks.js
useEffect(() => {
  let active = true;
  fetchBooks().then(items => { if (active) setBooks(old => mergeBooks(old, items)); }).catch(() => {});
  return () => { active = false; };
}, []);
```

Un effet synchronise un composant avec un système extérieur après le montage. Ici, le tableau vide indique que cet effet n’est pas relancé à chaque modification de l’état. Le nettoyage empêche une ancienne réponse d’appliquer une mise à jour après démontage. Un hook personnalisé, comme `useBooks`, regroupe des hooks et de la logique pour fournir une interface plus simple au composant appelant.

### useRef et useCallback

`useRef` conserve un objet mutable avec une propriété `current` à travers les rendus. React place par exemple un élément DOM dans `videoRef.current` via `ref={videoRef}`. Une modification de `current` ne déclenche pas de rendu. L’état `mode`, lui, change le JSX. Dans `ShareModal`, `sendingRef` sert au verrou immédiat et `sending` pilote l’affichage.

```js
// useCamera.js
const stop = useCallback(() => { release(); setMode('idle'); }, [release]);
```

`useCallback` conserve l’identité de la fonction tant que ses dépendances restent stables. Cela permet à d’autres callbacks et effets de l’utiliser avec des dépendances explicites. `release` libère le flux alors que `stop` remet aussi le mode à `idle`.

### forwardRef et useImperativeHandle

```jsx
// ProfileModal.jsx
const ProfileModal = forwardRef(function ProfileModal(_, ref) {
  // …
  useImperativeHandle(ref, () => ({show: modal.show}), [modal.show]);
```

`forwardRef` rend la référence du parent disponible au composant enveloppé. `useImperativeHandle` définit l’objet accessible au parent. `App` peut donc appeler `profileRef.current?.show()` ou `shareRef.current?.show()`. Chaque modale garde son élément DOM, son instance Bootstrap et ses états internes.

## 5. Fonctionnalités de bout en bout

### 5.1. Navigation et menu responsive

**Objectif.** Proposer l’accès à l’accueil et au profil, et afficher le libellé de localisation dans la barre de navigation. `App.jsx` fournit `location`, `locationAttribution` et `onProfile()` à `Header.jsx`. Le composant retourne le JSX et conserve un booléen `expanded` via `useState(false)`.

```jsx
// Header.jsx
<div className={`collapse navbar-collapse${expanded ? " show" : ""}`} id="menuLinks">
```

Un clic inverse le booléen avec `setExpanded(v => !v)`. En dessous de `lg`, Bootstrap affiche le bouton et `collapse` masque le menu tant que `show` est absent. À partir de `lg`, `navbar-expand-lg` impose la présentation étendue. `aria-expanded` et `aria-controls` informent les technologies d’assistance. Cliquer sur Profil appelle `onProfile()` puis la modale. La navigation utilise React et les styles Bootstrap. Un échec de localisation apparaît dans le libellé de la barre.

### 5.2. Catalogue de livres

**Objectif.** Afficher les livres locaux dès le premier rendu puis intégrer les publications du serveur. `data/books.js`, `App.jsx`, `hooks/useBooks.js`, `services/books.js`, `Catalogue.jsx` et `BookCard.jsx` se passent des objets contenant `title`, `author`, `description`, `image` et éventuellement `id`.

```js
// useBooks.js
const [books, setBooks] = useState(demoBooks);
```

`useBooks()` retourne `{ books, addBook }`. Son effet appelle `fetchBooks()`, qui retourne une promesse de tableau. À réception, la mise à jour fonctionnelle fusionne les données avec l’état le plus récent. `App` effectue le filtrage, `Catalogue` définit la grille Bootstrap et `BookCard({ book })` retourne une carte. Si GET échoue, le bloc `catch` de l’effet conserve les livres affichés. Les images emploient le chargement différé du navigateur.

### 5.3. Recherche par titre ou auteur

**Objectif.** Filtrer les livres déjà chargés. `Catalogue.jsx` rend un `input type="search"` contrôlé par `query`, et `onQueryChange(value)` met l’état de `App.jsx` à jour via `setQuery`.

```jsx
// Catalogue.jsx, expression de l'événement
onChange={event => onQueryChange(event.target.value)}
```

Le texte saisi est rogné et converti en minuscules françaises. `filter` renvoie les livres pour lesquels la chaîne `titre auteur` contient la saisie. Une chaîne vide correspond à tous les livres. Si la liste est vide, React affiche « Aucun livre trouvé ». Le traitement est local, sans requête HTTP. La recherche conserve les accents. Le clic sur la loupe appelle `searchRef.current?.focus()` et l’opérateur optionnel gère une référence absente.

### 5.4. Géolocalisation

**Objectif.** Demander une position au navigateur pour déterminer une région et un pays. `useLocation.js` appelle `loadLocationMenuItem()` de `services/location.js` au montage. Quand le cache ne suffit pas, le service appelle `getUserLocation()`, une fonction qui retourne une promesse de `GeolocationPosition`.

```js
// services/location.js
navigator.geolocation.getCurrentPosition(resolve, reject, {enableHighAccuracy: false, timeout: 15000, maximumAge: 60000});
```

La promesse adapte une API à callbacks. Le navigateur peut réutiliser une position récente et dispose d’un délai demandé de quinze secondes. Ensuite `setLocationMenuItem()` transmet `coords.latitude` et `coords.longitude` à `getAddress`. Le hook passe de « Localisation en cours... » au libellé. Le code d’erreur 1 donne « Localisation refusée ». Une API absente, une position indisponible, un délai dépassé ou un rejet réseau donnent « Localisation indisponible ». Le contexte doit autoriser la géolocalisation, par exemple localhost ou HTTPS.

### 5.5. Géocodage inverse avec Nominatim

**Objectif.** Convertir une latitude et une longitude en libellé lisible. `getAddress(latitude, longitude)` dans `services/location.js` retourne une promesse de chaîne. Le service crée l’URL de l’endpoint `reverse` et encode les paramètres avec `URLSearchParams` au format `jsonv2`, en français et au zoom 10.

```js
// services/location.js
const region = address.state || address.province || address.region || address.county || '';
if (!address.country) throw new Error('Adresse indisponible');
return [region, address.country].filter(Boolean).join(', ');
```

`fetch` lance le GET avec un timeout de dix secondes. Une réponse non OK ou une adresse sans pays entraîne un rejet. Une réponse valide est cachée par `setLocationMenuItem`. `useLocation` transmet le libellé et l’attribution `ATTRIBUTION` à `Header`, qui place cette dernière dans `title` et applique `aria-live="polite"` au libellé. L’état d’affichage du hook couvre aussi les erreurs de cette étape.

### 5.6. Cache de localisation

**Objectif.** Réutiliser une adresse pendant 24 h afin d’éviter de redemander une position et un résultat réseau. `cachedLocation(now = Date.now())` lit `bookswap-location` avec `readLocal`, parse le JSON et retourne le `label` valide ou `null`.

```js
// services/location.js
if (!pending) pending = setLocationMenuItem().finally(() => { pending = null; });
return pending;
```

`loadLocationMenuItem()` retourne une promesse du libellé caché si disponible. Sinon, une variable de module `pending` partage la même promesse entre appels concurrents, puis est libérée en cas de succès ou échec. Après succès, `setLocationMenuItem()` tente d’enregistrer `{ label, timestamp }` et retourne le libellé même si localStorage est bloqué. Un JSON malformé, une valeur future ou un âge d’au moins 24 h déclenche une nouvelle acquisition. Le cache de l’application dure 24 h et `maximumAge: 60000` concerne la position gérée par le navigateur.

### 5.7. Accès à la caméra

**Objectif.** Montrer un flux sans audio avant la capture. `CameraPanel.jsx` appelle `camera.open()`, fonction asynchrone de `useCamera.js`. `ProfileModal.jsx` choisit `user` et `ShareModal.jsx` choisit `environment`.

```js
// useCamera.js
const stream = await navigator.mediaDevices.getUserMedia({video: {facingMode: {ideal: facingMode}}, audio: false});
if (requestId !== generation.current) { stream.getTracks().forEach(track => track.stop()); return; }
```

Le mode passe de `idle` à `opening`. Après autorisation, le flux est affecté à `video.srcObject`, puis `video.play()` mène à `live`. La préférence `ideal` laisse le navigateur choisir un autre matériel disponible. `release()` incrémente une génération, arrête les pistes et détache la source. Un résultat reçu après fermeture est donc libéré sans relancer le flux. L’effet de nettoyage et les événements de fermeture utilisent cet arrêt. Si l’API ou l’autorisation fait défaut, le mode revient à `idle` et le panneau affiche « Caméra inaccessible ».

### 5.8. Capture et traitement des images

**Objectif.** Produire une image fixe et limiter sa taille. Le bouton Capturer s’affiche en mode `live` et appelle `capture()` dans `useCamera.js`. Cette fonction utilise `videoRef` et `canvasRef`, dessine synchroniquement une image et met à jour `hasPhoto` et `status`.

```js
// useCamera.js
const scale = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight));
canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
```

La dimension la plus longue est limitée à 640 pixels, avec un rapport largeur/hauteur conservé à l’arrondi près. Si la vidéo n’a pas ses dimensions, la capture s’arrête. Si le contexte 2D est indisponible, le statut le signale. Sinon `drawImage` remplit le Canvas, `toDataURL('image/jpeg', 0.8)` produit la chaîne JPEG et le flux est arrêté. `getBlob()` retourne une promesse de `Blob` JPEG pour l’envoi, ou `null` en l’absence de capture ou si la conversion ne fournit pas de fichier. Le CSS ajuste la prévisualisation indépendamment des pixels du Canvas.

### 5.9. Stockage local et restauration

**Objectif.** Garder une photo par usage et pouvoir la redessiner après fermeture ou rechargement. `storage.js` expose `readLocal(key)` et `saveLocal(key, value)`. Le premier retourne une chaîne ou `null`. Le second retourne `true` si l’écriture aboutit, `false` si elle échoue, par exemple faute de place.

```js
// useCamera.js
const saved = shouldSave && saveLocal(storageKey, photo.current);
setHasSaved(Boolean(readLocal(storageKey)));
```

Les clés sont `bookswap-profile` et `bookswap-cover`. Les chaînes Data URL comportent un préfixe JPEG et les octets encodés en base64. Après capture, `shouldSave` décide de l’écriture. `restore()` relit la chaîne, arrête le flux, crée un objet `Image` et renseigne son `src`. Dans `onload`, la génération courante est contrôlée avant `drawImage` et la mise à jour de `hasPhoto`. `onerror` affiche « Photo locale illisible ». L’état `hasSaved` pilote le bouton de restauration. Les origines `localhost:5173` et `localhost:3000` possèdent chacune leur espace de stockage.

### 5.10. Photo de profil

**Objectif.** Capturer une photo avec la préférence de caméra avant et la retrouver à l’ouverture suivante. `ProfileModal.jsx` configure le hook caméra, et `CameraPanel.jsx` présente les états du flux et du Canvas.

```jsx
// ProfileModal.jsx
const camera = useCamera({storageKey: 'bookswap-profile', facingMode: 'user'});
const modal = useBootstrapModal({onHide: camera.stop, onHidden: camera.reset, onShown: camera.restore});
```

Le profil utilise la valeur par défaut `shouldSave = true`. Lorsque Bootstrap termine l’ouverture, `restore()` affiche la photo locale si elle existe. Après capture, le hook s’occupe du JPEG et du statut de stockage. La fermeture arrête le flux puis efface la capture en cours et les messages en mémoire React. Un refus de caméra est affiché dans le panneau. Le profil reste une donnée locale du navigateur.

### 5.11. Modales et focus

**Objectif.** Ouvrir un dialogue au clavier ou à la souris, puis restituer le focus au déclencheur. `useBootstrapModal.js` retourne `{ elementRef, show, hide }`. `show()` copie l’élément actif dans `triggerRef` et ouvre l’instance de Modal. `hide()` demande sa fermeture.

```js
// useBootstrapModal.js
const hidden = event => { callbacks.current.onHidden?.(event); triggerRef.current?.focus(); };
```

L’effet crée `new Modal(element)`, enregistre les événements `hide.bs.modal`, `hidden.bs.modal` et `shown.bs.modal`, puis les retire et détruit l’instance au démontage. Bootstrap gère le fond, Échap et le confinement du focus. `hidden` déclenche la remise à zéro et la restitution du focus. Les composants gardent une référence vers leurs callbacks courants pour que les gestionnaires lisent la logique du dernier rendu. Le partage appelle `event.preventDefault()` sur `hide` pendant l’envoi pour éviter une fermeture prématurée.

### 5.12. Formulaire de partage

**Objectif.** Saisir titre, auteur et description, et associer une couverture. `ShareModal.jsx` affiche les champs requis, la caméra arrière et l’option de stockage local. `submit(event)` reçoit l’événement du formulaire et retourne une promesse résolue à la fin du traitement.

```jsx
// ShareModal.jsx
if (!camera.hasPhoto) { setStatus('Prenez une photo de couverture avant de partager.'); return; }
const data = new FormData(event.currentTarget);
```

La validation HTML utilise `required` et `maxLength`. Le gestionnaire bloque le rechargement par `event.preventDefault()`, rejette un second envoi avec `sendingRef` et vérifie la capture. Il construit `FormData` avant de désactiver le formulaire, arrête le flux et attend le Blob. Il ajoute le JPEG sous `cover` puis appelle `shareBook(data)`. `sending` rend les contrôles inactifs et `status` indique l’envoi ou l’erreur. `saveCover` contrôle la copie locale. En cas d’échec, `finally` libère le verrou pour permettre une nouvelle tentative. Après fermeture, le formulaire, les options et la caméra sont réinitialisés.

### 5.13. Communication avec le backend

**Objectif.** Obtenir les livres partagés au montage et transmettre une nouvelle publication. `services/books.js` définit `fetchBooks()` et `shareBook(data)`. Le premier retourne une promesse de tableau. Le second attend un `FormData` et retourne une promesse de livre.

```js
// services/books.js
const response = await fetch(`${apiBase}/api/books`, {method: 'POST', body: data, signal: AbortSignal.timeout(15000)});
```

Fetch encode les champs et le fichier. Il ajoute la frontière multipart au `Content-Type` automatiquement. Express lit puis valide les données et répond en JSON. Les deux appels ont un délai de quinze secondes. GET est déclenché par l’effet de `useBooks`, tandis que POST suit l’état `sending` de `ShareModal`. Une indisponibilité réseau ou une réponse invalide tombe dans le traitement d’erreur de l’appelant.

### 5.14. Réponses Success et Failure

**Objectif.** Savoir si le serveur accepte la publication. `server.js` retourne `{ status: 'Success', book }` avec HTTP 201, ou un `Failure` et un message lors d’un rejet. `shareBook(data)` interprète le code HTTP et le corps, puis renvoie le livre ou lève une exception.

```js
// services/books.js
if (!response.ok || result.status !== 'Success' || !result.book) throw new Error(result.message || 'Envoi refusé par le serveur.');
return result.book;
```

En cas de succès, `ShareModal` lance `onShared(book)`, déverrouille la fermeture et referme la modale. En cas d’erreur, la modale reste ouverte et son statut affiche le message. La case « Simuler une réponse Failure » envoie `simulateFailure=yes`. Le serveur renvoie alors HTTP 400 pour exercer ce chemin.

### 5.15. Mise à jour dynamique du catalogue

**Objectif.** Montrer immédiatement la nouvelle carte et la retrouver par GET lors d’un prochain chargement, tant qu’Express tourne. `App.jsx` transmet le callback suivant à `ShareModal`.

```jsx
// App.jsx
<ShareModal ref={shareRef} onShared={book => { addBook(book); setQuery(''); }} />
```

`addBook(book)` demande à `useBooks` de produire un nouveau tableau avec `mergeBooks(old, [book])`. Cette fonction prend deux tableaux et retourne les nouveaux éléments suivis des précédents. Les doublons d’UUID sont filtrés, y compris si le GET et le POST se croisent. L’état `query` est vidé pour révéler la carte. React ajoute le nouveau `BookCard`. En cas de `Failure`, le callback est absent du chemin d’erreur et le catalogue reste dans son état précédent. Au redémarrage d’Express, le tableau serveur repart vide.

```mermaid
sequenceDiagram
    actor U as Utilisateur
    participant M as ShareModal
    participant API as Express
    participant A as App et useBooks
    U->>M: Envoie le formulaire avec une capture
    M->>M: Canvas vers Blob JPEG
    M->>API: POST /api/books multipart
    alt Publication acceptée
        API->>API: Génère UUID et ajoute le livre
        API-->>M: 201, Success et livre
        M->>A: onShared(book)
        A->>A: Fusionne et vide la recherche
        M->>M: Ferme la modale
    else Validation ou échec simulé
        API-->>M: Failure et message
        M->>M: Affiche l’erreur et réactive le formulaire
    end
```


## 6. Bootstrap et construction de l’interface

Bootstrap fournit des composants et des utilitaires compilés à partir des imports Sass. Les composants reposent sur une hiérarchie HTML. Une carte associe `card`, `card-body`, `card-title` et `card-text`. Une modale associe `modal`, `modal-dialog`, `modal-content` et ses trois sections. Les champs emploient `form-control`, `form-label` et `form-check`. Les actions prennent `btn` puis une variante telle que `btn-primary`, `btn-accent` ou `btn-outline-primary`.

La grille Bootstrap est basée sur 12 colonnes. Un enfant `col-md-8` prend 8/12 de la ligne à partir de `md`. La ligne redistribue l’espace par Flexbox et utilise les gouttières des colonnes. Avec `row-cols-1 row-cols-sm-2 row-cols-lg-3`, le parent indique le nombre d’enfants par ligne et les enfants portent `col`. Les classes `g-3` et `g-lg-4` modifient les deux axes. `gx-4` ne concerne que l’axe horizontal.

| Section | Classes et effet |
| --- | --- |
| Barre de navigation | `navbar navbar-expand-lg container-fluid` fournit le conteneur responsive. `navbar-toggler` sert de commande mobile. `navbar-nav ms-auto` aligne le menu à droite sur grand écran. `rounded-pill` arrondit la pastille de localisation et les liens. |
| Hero | `bg-primary text-white overflow-hidden` gère couleurs et découpe. `row gx-4 align-items-center` positionne contenu et dessin. `col-12 col-md-8` et `col-md-4 d-none d-md-flex justify-content-end` structurent les deux zones. |
| Recherche | `d-flex flex-wrap justify-content-between gap-3` sur l’en-tête laisse la recherche passer à la ligne. `form-control rounded-pill`, `gap-2`, `mw-100` et `flex-shrink-0` dimensionnent la saisie et la loupe. |
| Catalogue et cartes | `row-cols-*` distribue les colonnes. `h-100` étend la carte à la hauteur disponible dans sa colonne. L’image remplit la largeur avec `w-100` et conserve ses proportions avec `object-fit-contain`. |
| Formulaire | `row g-3` et `col-12 col-sm-6` organisent les champs. `fw-semibold` donne du poids aux libellés. |
| Modales | `modal-dialog-centered` centre et `modal-dialog-scrollable` réserve le défilement au corps. `modal-fullscreen-sm-down` est appliquée au partage. |
| Caméra | `bg-secondary border rounded-fluid p-3 mt-3` compose le panneau. `d-flex flex-wrap gap-2` dispose les actions et autorise un retour à la ligne. Les classes d’affichage sélectionnent l’aperçu visible. |

Les utilitaires `m-*`, `p-*`, `gap-*` et `g-*` utilisent une échelle commune. Dans ce thème `gap-2` vaut 0,5 rem, `p-3` vaut 1 rem et `pb-5` vaut 3 rem. `text-primary`, `fw-semibold`, `rounded-pill` et `overflow-hidden` couvrent des besoins directement présents dans le JSX.

## 7. Sass et personnalisation graphique

### CSS, Sass et SCSS

Le navigateur interprète CSS. Sass est un préprocesseur qui génère ce CSS. SCSS est sa syntaxe à accolades, proche de CSS. Le compilateur résout les variables Sass, les maps, l’imbrication et les mixins. Un fichier commençant par un underscore est un partial. Vite charge un point d’entrée, `main.scss`, qui inclut les trois partials du projet.

Une variable Sass comme `$primary` existe pendant le build. Une propriété CSS comme `--bs-primary` est présente dans la feuille obtenue et se résout dans le navigateur selon la cascade. Dans le SVG du hero, `fill="var(--bs-accent)"` utilise la propriété CSS créée pour l’accent. `stroke="currentColor"` reprend la couleur de texte héritée du groupe `text-primary`.

### L’ordre de main.scss

1. `@use "sass:map"` donne accès aux opérations nommées sur les maps. Le mixin de bannière ajoute la mention de licence Bootstrap.
2. `bootstrap/scss/functions` charge les fonctions internes requises par les variables et les composants.
3. `@import "variables"` charge les choix BookSwap. Bootstrap importe ensuite ses variables et celles du mode sombre. Le suffixe `!default` donne une valeur à une variable encore absente ou nulle. Ainsi le `$primary` déjà défini par BookSwap est conservé.
4. On complète `$theme-colors` avant `bootstrap/scss/maps`, qui en dérive plusieurs maps. Puis on charge les mixins Bootstrap et la définition `$utilities`.
5. On étend `$utilities`, puis on importe le socle, la grille, les formulaires, boutons, transitions, navbar, cartes, bouton de fermeture et modales. `transitions` génère entre autres les règles de `collapse` et `fade`. Le module JS de Modal est importé localement dans le hook.
6. `utilities/api` génère les classes à partir des maps finalisées. Les partials `layout` et `components` ajoutent ensuite les adaptations du projet, telles que les dimensions fluides et le focus.

```scss
// main.scss
$theme-colors: map.merge($theme-colors, ("accent": $accent));
```

Une map associe des clés à des valeurs. `map.merge` renvoie une map enrichie dont les autres entrées sont conservées. Placée avant les maps dérivées, l’entrée `accent` est utilisée dans la génération de `btn-accent`, `text-accent` et de `--bs-accent`.

```scss
// main.scss
$utilities: map.merge($utilities, "rounded", "values", (
  "fluid": $radius-fluid
));
```

L’API Utilities transforme des métadonnées Sass en sélecteurs CSS. L’ajout d’une valeur à la map imbriquée `rounded.values` conserve les rayons natifs et génère `rounded-fluid` pour le panneau caméra. La carte et la modale utilisent la même valeur via leurs variables Sass dédiées. Une classe comme `flex-sm-grow-0` provient, elle, d’un utilitaire responsive natif.

### Le rôle des quatre fichiers SCSS

| Fichier | Contenu et effet visible |
| --- | --- |
| `main.scss` | Fait converger les tokens, maps, imports et utilitaires. L’ordre détermine quelles valeurs arrivent aux composants. Un import de composant inutilisé entraîne l’émission de CSS superflu. |
| `_variables.scss` | Définit palette, police, variables de bouton, d’input, de carte, de modale et de navbar. Contient aussi les dimensions particulières, les rayons fluides, l’ombre, la durée des mouvements et l’anneau de focus. |
| `_layout.scss` | Garde la largeur maximale BookSwap de 1 200 px, les marges intérieures fluides, le cadrage du hero, l’échelle typographique, la taille de l’illustration et les ajustements du menu ou de la recherche. |
| `_components.scss` | Garde la cible tactile de 44 px, le bouton de recherche carré, les styles de focus, les tailles des couvertures et de l’aperçu caméra, les retours à la ligne et les effets de survol. Les valeurs locales de modale adaptent l’espacement sous `sm`. |

Par exemple, changer `$primary` puis reconstruire le projet modifie le hero `bg-primary`, les boutons principaux, le contour des boutons de caméra, le texte des titres de cartes et le SVG. `$radius-fluid` se répercute par trois voies, via `$card-border-radius`, via `$modal-content-border-radius` et via `rounded-fluid`. Modifier une variable CSS en cours d’exécution dépend des propriétés qui la consomment. Un changement Sass est pris en compte lors de la génération des variantes et des états de leurs composants.

### Mixins et styles spécifiques

Un mixin est une recette Sass qui émet des règles à l’endroit d’un `@include`. Les mixins `media-breakpoint-up(md)` et `media-breakpoint-down(sm)` utilisent la map `$grid-breakpoints` de Bootstrap. L’imbrication de `h1` et `p` sous `.hero` décrit leur portée et produit des sélecteurs CSS ordinaires.

```scss
// _layout.scss
@include media-breakpoint-up(md) {
  .search-bar { width: min(100%, $search-width); }
}
```

Les classes `w-100` et `mw-100` expriment les largeurs relatives courantes. Le plafond de 26 rem du champ de recherche concerne le design BookSwap, donc il reste en SCSS. De même, `clamp` permet de faire varier continûment les tailles, tandis que la grille Bootstrap change aux seuils. `overflow-wrap: anywhere` évite que les titres, libellés ou statuts longs élargissent leur conteneur. Les styles de focus, le survol limité aux appareils compatibles et le respect de la réduction des animations préservent le comportement d’accessibilité.

Les anciens `width: 100%`, `object-fit: contain`, `display: grid` de centrage et `font-weight: 600` redeviennent des utilitaires quand les composants disposent de la classe adaptée. Pour les boutons contour, `btn-outline-primary` génère directement le mauve qu’un override de `btn-outline-secondary` produisait. L’ombre des modales passe par des variables Bootstrap à la source. Les différences et les valeurs conservées sont récapitulées dans [la mise en conformité](MISE-EN-CONFORMITE.md).

### Compilation avec Vite

`src/main.jsx` importe le SCSS. Vite appelle Sass, résout notamment les imports via `loadPaths: ['node_modules']`, puis gère le CSS. `quietDeps` limite les avertissements des dépendances et `silenceDeprecations: ['import']` cible les avertissements des imports Sass encore utilisés par la pile Bootstrap. Les fichiers SCSS constituent le point d’édition. Le build produit les fichiers CSS correspondants dans `dist/`.

## 8. Responsivité

Une approche mobile-first définit le cas étroit comme base. Les variantes suffixées s’appliquent à partir du seuil indiqué, jusqu’à ce qu’une autre règle les remplace. Un seuil correspond à une largeur de viewport en pixels CSS.

| Seuil | À partir de | Usage observé dans BookSwap |
| --- | ---: | --- |
| `xs` | 0 px | Base sans suffixe. |
| `sm` | 576 px | Deux cartes par ligne. Titre et auteur sur la même ligne. Le partage quitte le plein écran. |
| `md` | 768 px | Illustration visible. Le hero répartit 8/12 et 4/12. La recherche utilise son plafond de 26 rem. |
| `lg` | 992 px | Navbar entièrement déployée, trois cartes par ligne et gouttières `g-lg-4`. |
| `xl` | 1 200 px | Seuil Bootstrap disponible. `page-shell` limite le conteneur à 1 200 px via le thème. |
| `xxl` | 1 400 px | Seuil disponible. Le contenu plafonné reste centré. |

- **Navbar.** Sous `lg`, le toggler pilote `show`. À partir de `lg`, le collapse est visible et les liens sont alignés horizontalement. Le mixin sous `lg` adapte les marges de la pastille et le padding des liens.
- **Hero.** `col-12` garde le contenu seul sur mobile. `d-none d-md-flex` masque puis affiche la zone décorative, `mw-100` empêche le SVG de dépasser sa colonne et `align-items-center` centre les deux colonnes verticalement.
- **Catalogue.** Une carte par rangée sur mobile étroit, deux à partir de `sm`, trois à partir de `lg`. Dans chaque rangée, `h-100` aligne les fonds de cartes. La hauteur de la couverture évolue dans des limites fluides.
- **Recherche.** L’en-tête flex s’enroule. La barre prend jusqu’à la largeur disponible et, dès `md`, jusqu’à 26 rem. `min-width: 0` permet au champ de rétrécir tandis que la loupe conserve ses dimensions.
- **Modales.** Partage en plein écran jusqu’au seuil `sm`, centré et défilable ensuite. Profil centré et défilable à toutes les largeurs. Les actions `flex-grow-1 flex-sm-grow-0` occupent l’espace restant sur mobile et reprennent leur largeur intrinsèque à partir de `sm`. Les variables de padding utilisent le seuil Bootstrap.
- **Formulaire.** `col-12 col-sm-6` empile titre et auteur puis les place côte à côte. La description occupe toujours `col-12`.
- **Caméra.** `flex-wrap` répartit les boutons selon la place et `mw-100` les limite à la largeur du panneau. L’aperçu garde `w-100`, `object-fit-contain` et un maximum de 280 px en hauteur.

Les règles de réduction des animations et de capacité de survol tiennent compte du système et du matériel. Le JavaScript change les classes selon l’état du menu, des formulaires ou de la caméra. Les media queries compilées gèrent la largeur de l’écran.

## 9. Backend et communication HTTP

`server.js` fait `require('express')`, crée `app` et garde un tableau `sharedBooks`. Il l’exporte pour les tests. `if (require.main === module)` permet de lancer l’écoute avec `npm start`, tandis qu’un import laisse l’appelant décider du port. Express sert également `dist/` et répond HTTP 503 à la racine si le frontend compilé n’est pas disponible.

| Requête | Réponse |
| --- | --- |
| `GET /api/books` | HTTP 200 et tableau JSON contenant les livres partagés dans ce processus. |
| `POST /api/books` valide | HTTP 201, objet JSON `{ status: 'Success', book }`. |
| POST simulé, invalide ou illisible | HTTP 400, objet JSON `{ status: 'Failure', message }`. |
| Erreur remontée par un middleware | Code fourni par l’erreur, dont 413 si la limite du corps est dépassée, ou HTTP 500 par défaut. |

**Du formulaire au serveur.** `new FormData(event.currentTarget)` collecte les contrôles nommés. Le Blob JPEG devient le champ fichier `cover`, envoyé avec les champs texte via `multipart/form-data`. Le navigateur sépare les parties avec une frontière inscrite dans l’en-tête. Express lit un Buffer avec `express.raw({type: 'multipart/form-data', limit: '5mb'})`. En construisant une `Request` avec ce Buffer et son en-tête d’origine, Node peut appeler `request.formData()` pour reconstruire les champs et le fichier. JSON est le format de réponse.

**Validation.** Le serveur rogne les chaînes, impose des champs non vides et des limites de 150 caractères pour le titre et l’auteur et 1 500 pour la description. La couverture doit être un `File` non vide, de type déclaré JPEG, de 2 Mio maximum, et commencer par les trois octets `FF D8 FF`. Ce dernier contrôle vérifie la signature attendue du fichier. La simulation échoue avant stockage.

```js
// server.js
const book = {id: randomUUID(), title, author, description, image: `data:image/jpeg;base64,${bytes.toString('base64')}`};
sharedBooks.unshift(book);
res.status(201).json({status: 'Success', book});
```

L’UUID sert d’identifiant stable pour React et la fusion du catalogue. La Data URL permet d’afficher directement la couverture dans `BookCard`. Le tableau en mémoire est commun aux requêtes de ce processus et repart vide au redémarrage. Le navigateur conserve séparément les photos mises en localStorage. Une réponse Success déclenche l’ajout à l’état React et vide le filtre, puis un rechargement retrouve le livre par la route GET tant que le serveur tourne.

## 10. Questions possibles de l’enseignant

| Question | Réponse à expliquer pendant la démonstration |
| --- | --- |
| Pourquoi `className` et `htmlFor` ? | Ce sont les noms des props JSX qui produisent les attributs HTML `class` et `for`. |
| Quel composant possède `query` ? | `App`, car il calcule les résultats. `Catalogue` reçoit la valeur courante et déclenche `onQueryChange`. |
| Pourquoi `children` dans le catalogue ? | `App` prépare les cartes. Le catalogue contrôle leur emplacement et la grille. |
| Pourquoi `setBooks(old => …)` ? | React fournit le dernier état. Un retour tardif du GET tient compte des cartes déjà ajoutées par un POST. |
| Quand utilise-t-on `useEffect` ? | Pour la synchronisation avec une API extérieure, par exemple monter le plugin Modal ou charger les livres. Les effets peuvent renvoyer un nettoyage. |
| Qu’apporte `sendingRef` en plus de `sending` ? | Le verrou est modifiable immédiatement. L’état `sending` déclenche un rendu des contrôles désactivés. |
| Que renvoie la référence de la modale ? | Un objet exposant `show`, construit par `useImperativeHandle`. Le parent utilise cette commande. |
| Qui rétablit le focus après la fermeture ? | Le hook lit `triggerRef.current` lors de `hidden.bs.modal` et appelle `focus()`. |
| Que signifie `col-12 col-md-8` ? | Pleine largeur sous 768 px, puis 8 colonnes sur 12. |
| Pourquoi `d-none d-md-flex` sur l’illustration ? | Masquage par défaut, disposition Flexbox dès `md`. Le point de rupture est CSS. |
| Dans quel ordre intervient `!default` ? | Les tokens BookSwap sont déclarés avant les valeurs de Bootstrap. Le compilateur conserve les valeurs BookSwap déjà initialisées. |
| Pourquoi enrichir `$theme-colors` avant `maps` ? | Plusieurs structures et variantes sont dérivées de cette map. Elles doivent inclure l’accent dès leur calcul. |
| Que produit `map.merge($utilities, "rounded", "values", …)` ? | Une map mise à jour qui ajoute le rayon fluide aux valeurs de l’utilitaire Bootstrap. L’API génère ensuite la classe. |
| Pourquoi garder `clamp` dans le SCSS ? | Il adapte continûment une taille entre des bornes, par exemple la hauteur de couverture. |
| Comment la caméra avant est-elle sélectionnée ? | Le profil fournit `facingMode: 'user'` comme préférence. Le matériel disponible guide le choix final. |
| À quoi sert `requestId !== generation.current` ? | Une résolution tardive peut arriver après fermeture. Le code arrête alors les pistes de cette requête et ignore son résultat. |
| Pourquoi une Data URL et un Blob ? | localStorage stocke des chaînes. FormData transmet un Blob JPEG comme fichier. |
| Que se passe-t-il si le cache est expiré ? | Le service tente le GPS et le géocodage. Les appels simultanés partagent la promesse dans `pending`. |
| Pourquoi la photo présente en développement n’apparaît-elle pas sur le port 3000 ? | Le port participe à l’origine utilisée pour isoler localStorage. |
| Pourquoi laisser Fetch écrire le Content-Type du POST ? | Le navigateur ajoute la frontière multipart qui correspond au corps généré. |
| Comment expliquer 201 et 400 ? | 201 confirme une création. 400 représente une requête rejetée, y compris l’échec simulé du TP. |
| Que reste-t-il après un redémarrage d’Express ? | Les six exemples et les photos conservées dans le navigateur. Le tableau des livres partagés repart vide. |
| Quel est le rôle de Vite face à Express ? | Vite transforme et assemble le frontend. Express traite les routes et sert le build. |
| Comment les versions diffèrent-elles ? | La version historique manipulait le DOM depuis du JavaScript global. La migration a introduit composants, hooks et build Vite. Ce travail a remplacé les règles d’interface redondantes par les conventions Bootstrap et recentré Sass sur le thème. |
