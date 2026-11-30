# 02 — Comprendre React à partir de BookSwap

## 1. Montage de l'application

Dans `index.html`, l'ancienne interface est remplacée par un conteneur :

```html
<div id="root"></div>
<script type="module" src="/src/main.jsx"></script>
```

`src/main.jsx` importe le thème et monte le composant principal :

```jsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import '../scss/main.scss';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
```

`createRoot` confie à React le contrôle du contenu de `#root`. React exécute les composants pour obtenir la description de l'interface, puis applique les changements nécessaires au DOM. Vite transforme le JSX en JavaScript exécutable. La configuration n'utilise pas `StrictMode`.

## 2. Composants et JSX

Un composant est une fonction qui retourne une description de l'interface. Il commence par une majuscule et peut être utilisé comme une balise. Exemple de `BookCard.jsx` (extrait) :

```jsx
export default function BookCard({ book }) {
  return <div className="col-12 col-sm-6 col-lg-4 book-column">
    <article className="card book-card h-100">
      <div className="book-media"><img src={book.image} alt={book.title} loading="lazy" /></div>
      <div className="card-body d-flex flex-column">
        <h3 className="card-title h5">{book.title}</h3>
        <p className="author mb-2">{book.author}</p>
        <p className="description card-text">{book.description}</p>
      </div>
    </article>
  </div>;
}
```

Les accolades insèrent des expressions JavaScript ; `className` remplace `class`, `htmlFor` remplace `for` dans les labels et `onClick` reçoit une fonction. Le JSX ne constitue pas une chaîne HTML à insérer via `innerHTML` : les valeurs textuelles sont rendues comme du texte. Cela évite l'injection HTML directe par les titres et auteurs, sans dispenser de valider les données et URLs.

## 3. Props et circulation des données

`App.jsx` passe des informations à ses enfants :

```jsx
<Header location={location.label} locationAttribution={location.attribution}
  onProfile={() => profileRef.current?.show()} />
```

Le parent décide de la valeur ; `Header` la lit via ses props. Une prop callback permet à l'enfant de signaler un événement au parent. Dans `Catalogue`, `onQueryChange(event.target.value)` transmet la nouvelle recherche à `App`. L'enfant ne modifie pas directement l'état du parent. Les `children` de Catalogue représentent les cartes et le message vide que `App` lui fournit.

## 4. État et rendu déclaratif

```jsx
const [query, setQuery] = useState('');
const needle = query.trim().toLocaleLowerCase('fr');
const visible = books.filter(book => `${book.title} ${book.author}`.toLocaleLowerCase('fr').includes(needle));
```

`useState` mémorise une valeur entre les rendus. `setQuery` planifie un nouveau rendu ; la liste visible est recalculée à partir des données, pas stockée séparément. `query` est un instantané du rendu courant : il ne faut pas attendre que l'appel à `setQuery` le modifie immédiatement dans la fonction en cours.

Dans l'ancienne version, `displayBooks` vide la grille, crée des éléments et les ajoute un par un. Maintenant :

```jsx
{visible.map(book => <BookCard key={book.id || book.title} book={book} />)}
{!visible.length && <p className="text-body-secondary">Aucun livre trouvé.</p>}
```

React utilise les `key` pour reconnaître les éléments de la liste. Les livres partagés ont un UUID ; les exemples utilisent leur titre unique dans le jeu actuel. `map` produit les composants et `&&` réalise un rendu conditionnel. Il faut éviter la mutation directe des tableaux d'état ; `useBooks` crée un nouveau tableau.

## 5. Hooks employés

| Hook | Utilisation réelle | Pourquoi |
|---|---|---|
| `useState` | Recherche, livres, localisation, menu, états caméra/envoi | Une modification peut déclencher un rendu |
| `useEffect` | Charger données au montage, créer une modale, nettoyer caméra | Synchroniser React avec un système externe |
| `useRef` | Vidéo, canvas, flux, modale, formulaire, verrous | Conserver une référence mutable sans provoquer un rendu |
| `useCallback` | `stop`, `reset`, `restore`, `show`, `hide` | Stabiliser l'identité de certaines fonctions selon leurs dépendances |
| `useImperativeHandle` | Exposer `show()` au parent dans les modales | Adapter une interface impérative |

`forwardRef` transmet la ref à ces deux composants ; ce n'est pas un hook. React 19 offre d'autres possibilités de transmission de refs, mais le code livré conserve `forwardRef`. `useMemo` n'est pas utilisé : filtrer quelques livres ne le justifie pas.

## 6. Effets et cycle de vie

Dans `useLocation.js` (extrait simplifié) :

```js
useEffect(() => {
  let active = true;
  loadLocationMenuItem().then(label => {
    if (active) setState({label, attribution: ATTRIBUTION});
  });
  return () => { active = false; };
}, []);
```

Un effet à dépendances vides s'exécute après le montage, puis son nettoyage au démontage (des remontages restent possibles). `active` empêche une mise à jour tardive ; il n'annule pas la requête réseau. La caméra dispose en plus d'un véritable nettoyage des pistes. Un effet n'est pas le lieu pour recalculer une liste purement dérivée comme `visible`.

## 7. Hooks personnalisés et services

`useBooks`, `useLocation`, `useCamera` et `useBootstrapModal` sont des fonctions personnalisées qui appellent des hooks React. On les appelle au niveau supérieur d'un composant, pas dans une boucle ou condition. Chaque invocation de `useCamera` possède son propre état. Les services `books`, `location`, `storage` sont de simples modules JS : ils ne font pas de rendu et peuvent être testés indépendamment.

**À expliquer au professeur :** React n'a pas remplacé les API navigateur ni Express ; il a surtout remplacé la manière d'organiser l'interface et de synchroniser l'affichage avec les données.
