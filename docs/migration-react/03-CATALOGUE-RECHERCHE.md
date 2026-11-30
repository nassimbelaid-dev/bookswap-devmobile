# 03 — Catalogue et recherche

## Ancien fonctionnement

`script.js` définissait les six livres puis appelait `displayBooks(books)`. Cette fonction faisait `booksGrid.innerHTML = ''`, créait les colonnes, images, titres et textes avec `document.createElement`, puis les ajoutait via `appendChild`. Après une réponse du serveur, elle était rappelée. Le champ de recherche ne filtrait pas le catalogue.

## Nouvelle répartition

| Fichier | Responsabilité |
|---|---|
| `src/data/books.js` | Tableau `demoBooks` (six exemples) |
| `src/services/books.js` | `fetchBooks()` et `shareBook()` |
| `src/hooks/useBooks.js` | État du catalogue et fusion |
| `src/App.jsx` | État de recherche, filtrage, ajout après partage |
| `src/components/Catalogue.jsx` | Champ de recherche et grille |
| `src/components/BookCard.jsx` | Présentation d'un livre |

## Initialisation et récupération API

Extrait de `useBooks.js` :

```js
const [books, setBooks] = useState(demoBooks);
useEffect(() => {
  let active = true;
  fetchBooks().then(items => { if (active) setBooks(old => mergeBooks(old, items)); }).catch(() => {});
  return () => { active = false; };
}, []);
```

Les exemples s'affichent immédiatement. `fetchBooks` appelle GET `/api/books` après montage et fusionne les livres partagés avec ceux déjà visibles. En cas d'erreur, les exemples restent disponibles, mais aucun message d'erreur n'est affiché (limite actuelle). La fonction passée à `setBooks` reçoit l'état précédent le plus récent, ce qui réduit les risques de perdre une mise à jour concurrente.

```js
export function mergeBooks(current, incoming) {
  const known = new Set(current.map(b => b.id).filter(Boolean));
  return [...incoming.filter(b => { if (known.has(b.id)) return false; if (b.id) known.add(b.id); return true; }), ...current];
}
```

Cette fonction évite les doublons d'UUID existants et ceux reçus dans le même lot ; les nouveaux livres sont ajoutés en tête. Elle ne déduplique pas les objets sans identifiant. Les exemples n'ont pas d'UUID, contrairement aux livres partagés.

## Recherche contrôlée

Dans `Catalogue.jsx`, l'input reçoit `value={query}` et `onChange={event => onQueryChange(event.target.value)}`. Sa valeur est donc contrôlée par l'état de `App`. Le bouton loupe se contente de redonner le focus au champ avec `searchRef.current?.focus()` ; le filtrage est déjà immédiat lors de la saisie.

Dans `App.jsx` :

```js
const [query, setQuery] = useState('');
const needle = query.trim().toLocaleLowerCase('fr');
const visible = books.filter(book => `${book.title} ${book.author}`.toLocaleLowerCase('fr').includes(needle));
```

Le filtre ignore la casse et les espaces aux extrémités, mais ne normalise pas les accents. Il est local : aucune requête HTTP à chaque caractère. Les descriptions ne sont pas incluses dans le filtre.

## Partage réussi

```jsx
<ShareModal ref={shareRef} onShared={book => { addBook(book); setQuery(''); }} />
```

Le callback reçoit le livre validé par Express, appelle `addBook` et efface la recherche pour le rendre visible. Le changement d'état déclenche le rendu des cartes sans appeler une fonction `displayBooks()`.

## Responsive

Chaque `BookCard` possède `col-12 col-sm-6 col-lg-4`. La grille passe de 1 colonne à 2 dès 576 px, puis 3 dès 992 px. Les images locales sont sous `public/assets/covers/`, et Vite les copie dans `dist/assets/covers/`. `loading="lazy"` permet de différer certaines images hors écran.

## Tests à faire

Rechercher `Camus`, puis `1984`, puis un terme absent. Effacer la recherche. Partager un livre, vérifier sa présence sans actualiser, puis recharger (serveur toujours actif). Arrêter Express et vérifier que les six exemples restent accessibles après rechargement en mode Vite.
