# Catalogue et affichage dynamique

## Emplacement

- `index.html` : conteneur `.row.books-grid` et section de recherche.
- `script.js` : tableau `books`, fonction `displayBooks(bookList)` et récupération GET.
- `assets/covers/` : six illustrations SVG de démonstration.
- `scss/_layout.scss` et `scss/_components.scss` : styles de grille et des cartes.

## Fonctionnement

Le tableau `books` contient six livres de démonstration, avec titre, auteur, description et chemin d'image. `displayBooks()` vide la grille et parcourt la liste avec `forEach()`. Chaque carte est créée avec `document.createElement()` et insérée avec `appendChild()`.

Les titres, auteurs et descriptions utilisent `textContent` plutôt qu'une interpolation HTML ; cela évite d'interpréter ces champs comme du balisage. Les images possèdent un texte alternatif et `loading = 'lazy'`.

## Responsive

```js
column.classList.add('col-12', 'col-sm-6', 'col-lg-4', 'book-column');
```

| Largeur | Colonnes |
| --- | --- |
| Moins de 576 px | 1 |
| De 576 à moins de 992 px | 2 |
| À partir de 992 px | 3 |

Bootstrap gère la grille. `card`, `h-100` et `d-flex` contribuent à la structure des cartes ; Sass personnalise leur aspect.

## Synchronisation des livres partagés

Au démarrage, les six livres sont affichés immédiatement. Ensuite `fetch('/api/books')` récupère les livres partagés et les ajoute au début du tableau. Une vérification par UUID limite les doublons déjà connus. Si la requête échoue, les livres de démonstration restent visibles.

Lors d'un partage réussi, le livre renvoyé par le serveur est ajouté au tableau puis `displayBooks(books)` actualise la grille sans recharger la page.

## Limites

La barre de recherche est uniquement graphique ; aucun filtre n'est implémenté. Mes livres et Messages sont des liens non fonctionnels. Pas de page de détail ni de mécanisme d'échange entre utilisateurs dans ce code. Les livres créés ne sont pas sauvegardés en base.

## Future migration React

`displayBooks()` pourra être remplacée par un composant `BookGrid` qui affiche des `BookCard` avec `map()`. La liste sera conservée dans un état React ; une modification de cet état déclenchera le rendu plutôt que des manipulations manuelles du DOM.
