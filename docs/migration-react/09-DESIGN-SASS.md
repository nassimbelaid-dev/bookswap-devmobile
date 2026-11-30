# 09 — Design Bootstrap et Sass dans React

## Le design a été conservé

Les quatre fichiers `scss/main.scss`, `_variables.scss`, `_layout.scss`, `_components.scss` sont identiques entre les archives Sass et React. Les styles ne sont donc pas remplacés par une bibliothèque React. Le JSX reprend les classes existantes, notamment `page-shell`, `hero`, `book-card`, `camera-panel` et les classes Bootstrap.

| Élément | Valeur / mécanisme |
|---|---|
| Primaire | #30265c (indigo) |
| Accent | #ddf47a (lime) |
| Secondaire | #efecfa (lavande) |
| Fond / texte | #f8f8fc / #211d33 |
| Police | Plus Jakarta Sans, chargée par Google Fonts dans index.html, fallback système |
| Boutons | Rayon 50rem, hauteur min. 44px |
| Cartes, modales | `clamp(1rem, 2.5vw, 1.5rem)` |
| Transition | 220ms ease, désactivée pour prefers-reduced-motion |

## Chaîne de compilation

Ancienne version : `npm run sass:build` compilait `scss/main.scss` vers `styles.css` ; `sass:watch` surveillait les modifications ; Express servait le CSS. Nouvelle version : `src/main.jsx` contient `import '../scss/main.scss'`. Vite appelle Sass automatiquement, injecte les styles pendant le développement et produit des fichiers CSS dans `dist/` pour le build. Les scripts Sass manuels et le fichier compilé à la racine sont retirés. Ne pas éditer `dist/`.

## Personnaliser la source de Bootstrap

Dans `scss/main.scss` (extrait) :

```scss
@use "sass:map";
@import "bootstrap/scss/functions";
@import "variables";
@import "bootstrap/scss/variables";
@import "bootstrap/scss/variables-dark";
$theme-colors: map.merge($theme-colors, ("accent": $accent));
@import "bootstrap/scss/maps";
@import "bootstrap/scss/mixins";
@import "bootstrap/scss/utilities";
```

Le fichier réel importe aussi le banner, les composants, les helpers, l'API utilities puis layout/components. Les variables BookSwap précèdent les valeurs `!default` de Bootstrap ; `map.merge` étend la palette et génère les classes `btn-accent`, etc. Sass utilise encore la chaîne `@import` compatible avec Bootstrap de cette version, dont Vite masque les avertissements de dépréciation `import`. Ce n'est pas une migration intégrale vers `@use`.

## Adapter le HTML au JSX

`class` devient `className`, `for` devient `htmlFor`, certains attributs SVG/HTML passent en camelCase. Les classes Bootstrap ne changent pas. Le menu mobile est contrôlé par `expanded` dans Header et la classe `show` est ajoutée conditionnellement. Les modales utilisent l'API JavaScript Bootstrap via le hook ; la navbar ne dépend plus du bundle JS global.

## Responsive et accessibilité

`BookCard` conserve la grille `col-12 col-sm-6 col-lg-4`. `ShareModal` utilise `modal-fullscreen-sm-down`. `_components.scss` utilise `media-breakpoint-down(sm)` pour adapter les paddings et boutons de modale, et `@media (hover: hover)` pour les effets de survol uniquement sur appareils compatibles. Les focus visibles et `prefers-reduced-motion` sont préservés. Tester clavier, zoom, petits écrans, textes longs et rendu hors connexion (police de secours).

## Où changer quoi ?

- `_variables.scss` : couleurs, rayons, polices, espacements, transitions.
- `_layout.scss` : navigation, hero, grille et structure responsive.
- `_components.scss` : boutons, cartes, formulaires, caméra et modales.
- `src/components/*.jsx` : structure et classes spécifiques.

La [documentation Sass historique](../ancienne-version/PERSONNALISATION-SASS.md) détaille les choix de design toujours applicables, mais ses commandes et chemins liés à `styles.css` ne sont plus valables. Pour Ionic, il faudra mapper les tokens vers les variables CSS Ionic si ses composants remplacent certains composants Bootstrap ; leurs styles ne seront pas automatiquement identiques.
