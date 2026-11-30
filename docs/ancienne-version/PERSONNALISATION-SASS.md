# BookSwap — Personnalisation de Bootstrap avec Sass

## 1. Objectif et périmètre

Faire évoluer la série 2 vers une identité Indigo & Lime, mobile-first, sans réécrire la logique JavaScript ni le backend. React et Ionic/Capacitor viendront dans des étapes séparées. Le projet de départ est le ZIP BookSwap-TP2 fourni le 30/11/2026.

Le projet initial utilisait Bootstrap compilé, puis un fichier CSS marron chargé séparément. Sass était présent dans package.json mais aucun fichier SCSS ni script de compilation n'était configuré. Le serveur Express servait déjà le HTML, les styles, le JS et la bibliothèque Bootstrap. La grille était générée en JavaScript avec six livres de démonstration et des images distantes. Les breakpoints personnalisés (679 et 923 px) ne correspondaient pas à ceux de Bootstrap.

## 2. Démarrage et manipulation

Node.js 22 ou supérieur. Dans le dossier du projet décompressé :

```bash
npm ci
npm run sass:build
npm start
```

Ouvrir http://localhost:3000. Pour modifier le thème en direct, lancer `npm run sass:watch` dans un autre terminal, modifier un fichier SCSS puis actualiser le navigateur. Le CSS livré est déjà compilé ; il est régénéré par Sass. Ne pas éditer `styles.css` manuellement.

Pour appliquer ces changements sur le projet initial plutôt que de repartir du ZIP : sauvegarder l'ancien CSS, copier `scss/` et `assets/`, remplacer `index.html`, `script.js`, `server.js` et `package.json` par les versions livrées (ou comparer les modifications), puis compiler. Les dépendances et le fichier de verrouillage restent inchangés. Ne pas copier node_modules ; npm ci le reconstitue pour le système local.

## 3. Architecture obtenue

```text
BookSwap-Sass/
  index.html                 Structure et composants Bootstrap
  script.js                  Affichage dynamique et fonctionnalités TP2
  server.js                  Express et API
  package.json               Commandes Sass et dépendances
  package-lock.json          Versions verrouillées
  styles.css                 CSS généré : Bootstrap + BookSwap
  scss/
    main.scss                Point d'entrée et imports
    _variables.scss          Design tokens et variables Bootstrap
    _layout.scss             Navigation, hero, grille et responsive
    _components.scss         Boutons, cartes, formulaires, caméra et modales
  assets/covers/             Six illustrations SVG locales de démonstration
  docs/
    PERSONNALISATION-SASS.md  Cette documentation
  README.md                  Lancement et démonstration
```

## 4. Comment la personnalisation Sass fonctionne

Sass est un préprocesseur : le navigateur lit le CSS, pas le SCSS. Les variables Sass sont évaluées au moment de la compilation. Bootstrap définit ses valeurs par défaut avec `!default`, donc nos variables déclarées avant ses propres variables sont utilisées par ses composants. Le fichier main.scss reprend l'ordre d'importation officiel de la version Bootstrap installée ; les imports détaillés permettent d'étendre la palette avant le calcul des maps et des utilitaires.

Extrait de `scss/_variables.scss` :

```scss
$primary: #30265c;
$secondary: #efecfa;
$accent: #ddf47a;
$body-bg: #f8f8fc;
$body-color: #211d33;
$font-family-sans-serif: "Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", sans-serif;
$btn-border-radius: 50rem;
$radius-fluid: clamp(1rem, 2.5vw, 1.5rem);
$card-border-radius: $radius-fluid;
```

Extrait de `scss/main.scss` (le fichier réel contient aussi tous les imports des composants Bootstrap) :

```scss
@use "sass:map";
@import "bootstrap/scss/functions";
@import "variables";
@import "bootstrap/scss/variables";
@import "bootstrap/scss/variables-dark";
$theme-colors: map.merge($theme-colors, ("accent": $accent));
@import "bootstrap/scss/maps";
// ... mixins, utilitaires, composants Bootstrap ...
@import "layout";
@import "components";
```

`map.merge()` ajoute le vert lime à la palette Bootstrap. Bootstrap génère notamment `.btn-accent`, `.text-accent` et `.bg-accent`, sans créer manuellement chacune de ces classes. Les composants personnalisés utilisent également les mêmes variables. Les imports SCSS classiques sont conservés pour la compatibilité avec Bootstrap 5.3 ; ils sont dépréciés par Sass, donc à réévaluer lors d'une future mise à niveau. Le script masque les avertissements d'importation connus et ceux des dépendances, sans modifier node_modules.

Dans index.html, une seule feuille est chargée (`styles.css`) ; le CSS Bootstrap précompilé est retiré pour éviter les doublons. Le bundle JavaScript Bootstrap est conservé pour les modales et le menu mobile.

## 5. Décisions graphiques et fonctionnalités Sass

| Décision | Mise en œuvre | Pourquoi |
|---|---|---|
| Indigo #30265C | `$primary` | Identité éditoriale distincte du marron |
| Lime #DDF47A | `$accent`, `map.merge` | Met en évidence le partage de livres |
| Lavande #EFECFA | `$secondary` | Surfaces douces et secondaires |
| Blanc perle #F8F8FC / blanc #FFFFFF | `$body-bg`, `$surface`, `$card-bg` | Fond léger et cartes lisibles |
| Encre #211D33 | `$body-color` | Texte sombre, lisible |
| Plus Jakarta Sans | Variable de police + Google Fonts | Typographie moderne, fallback système hors ligne |
| Boutons pilule | `$btn-border-radius: 50rem`, 44 px minimum | Cohérence, cibles tactiles |
| Cartes et modales fluides | `clamp(1rem, 2.5vw, 1.5rem)` | Arrondis évoluant entre 16 et 24 px (base 16 px) |
| Espacements et titres adaptatifs | `clamp()` | Transition progressive mobile/desktop |
| Responsive Bootstrap | `col-12 col-sm-6 col-lg-4`, mixins `media-breakpoint-*` | 1 colonne sous 576 px, 2 à partir de 576 px, 3 à partir de 992 px |
| Transitions de 220 ms | `$motion`, `$btn-transition` | Retour visuel doux ; mouvement réduit si demandé par l'utilisateur |
| Ombres légères, pas de dégradés | Variables Bootstrap et SCSS | Design simple, profondeur mesurée |
| Couvertures non recadrées | `object-fit: contain` | Préserver le contenu d'une couverture |
| Contraste des boutons secondaires | `@include button-outline-variant($primary)` | Éviter un contour lavande trop clair sur fond blanc |

Les fonctionnalités Sass utilisées : variables (`$...`), fichiers partiels (`_...scss`), imports, module `sass:map`, map de couleurs, mixins Bootstrap (`@include`), fonctions de couleur (`rgba`). `clamp()`, les media queries et `prefers-reduced-motion` sont du CSS standard, pas des API spécifiques à Sass.

## 6. Modifications par fichier

- **index.html** : navbar claire, logo textuel, hero indigo avec appel à l'action lime, recherche repositionnée, cartes et modales cohérentes. Les identifiants et les classes fonctionnelles des modales, de la caméra et du formulaire restent présents. Les classes `btn-orange` sont remplacées par les variantes Bootstrap.
- **script.js** : seules les URL des six images de démonstration et la structure de `displayBooks()` sont modifiées (colonnes Bootstrap, conteneur `.book-media`, chargement différé des images). Les photos envoyées par l'utilisateur continuent d'être affichées depuis l'API. La géolocalisation, le cache, `setupCamera()`, FormData et les événements des modales restent inchangés.
- **server.js** : ajout de l'alias statique `/assets` pour servir les SVG. Les routes GET/POST `/api/books` et leurs réponses sont inchangées.
- **package.json** : ajout des commandes `sass:build` et `sass:watch`. Aucune nouvelle dépendance npm.
- **styles.css** : ancien fichier remplacé par la sortie compilée de Sass ; les règles nécessaires ont été migrées dans les partiels.
- **assets/covers/** : illustrations typographiques originales, pas les couvertures des éditions commerciales. Elles rendent la démonstration indépendante du service placehold.co.

## 7. Bibliothèques et API

| Élément | Rôle |
|---|---|
| Bootstrap 5.3.9 | SCSS, grille responsive, classes utilitaires, modales, menu collapsible |
| Dart Sass 1.108.2 | Compilation SCSS vers CSS (dépendance de développement) |
| Express 5.3.0 | Serveur HTTP et API, fichiers statiques |
| Google Fonts | Police Plus Jakarta Sans (ressource externe, fallback système) |
| SVG inline / fichiers SVG | Icônes et illustrations, aucune bibliothèque d'icônes ajoutée |
| API navigateur Geolocation + Nominatim | Localisation et géocodage inverse (existants) |
| localStorage | Cache de 24 h et photos locales (existant) |
| getUserMedia + canvas | Capture de photo et factorisation (existants) |
| FormData + fetch | Envoi multipart au serveur (existants) |
| Request.formData de Node.js | Lecture du multipart côté serveur, sans nouvelle bibliothèque (existant) |

## 8. Validation et limites

Compilation `npm run sass:build` réussie avec les dépendances du ZIP, syntaxe JS vérifiée. Tests HTTP : page, CSS, script, bundle Bootstrap, SVG et GET livres accessibles ; POST valide -> HTTP 201 Success ; échec simulé et JPEG invalide -> HTTP 400 Failure. Contrôle statique : IDs uniques, cibles de modales présentes, deux canvas conservés et une seule feuille CSS.

Le navigateur Chromium de l'environnement a bloqué l'accès à localhost (`ERR_BLOCKED_BY_ADMINISTRATOR`). Le rendu final, le responsive visuel et le parcours caméra complet restent donc à tester manuellement. Google Fonts n'a pas pu être téléchargé/vérifié dans cet environnement ; la police système est prévue en secours. L'installation propre `npm ci` n'a pas été exécutée ici ; la compilation utilise les dépendances déjà présentes dans le ZIP d'origine. Les livres partagés sont encore stockés en mémoire côté serveur ; les liens Mes livres et Messages ainsi que la recherche restent des éléments d'interface sans logique métier, comme dans le projet initial.

Checklist locale : vérifier 320/375/768/1024 px, absence de défilement horizontal, navigation mobile, ouverture du profil, géolocalisation et cache, capture de photo, restauration locale, Failure (modale ouverte), Success (modale fermée et nouveau livre affiché). Utiliser localhost ou HTTPS pour les API caméra et géolocalisation.

## 9. Prochaine étape : React puis Ionic/Capacitor

1. Stabiliser cette version Sass et ses tests, sans migration simultanée.
2. Créer le frontend React (par exemple avec Vite), conserver Express comme backend séparé et réutiliser les tokens et styles SCSS. Migrer le HTML en composants `Header`, `Hero`, `BookList`, `BookCard`, `ShareBookModal`, `ProfileModal`. Remplacer les manipulations DOM de `displayBooks()` par un état React et isoler le cache, la géolocalisation, la caméra et l'API dans des services/hooks. Adapter les modales pour qu'elles soient pilotées par React, sans double gestion du DOM.
3. Intégrer Ionic React si ses composants mobiles sont souhaités. Ionic est la bibliothèque UI ; Capacitor est le runtime natif qui embarque le build web dans une WebView iOS/Android. Capacitor seul peut également empaqueter un frontend React conservant Bootstrap. Éviter une coexistence confuse entre deux systèmes UI ; garder les tokens et porter progressivement les composants vers Ionic si choisi.
4. Configurer l'URL du backend Express pour le mobile (localhost dans la WebView ne désigne pas le PC), HTTPS et CORS si origine distincte. Tester les permissions, les safe areas, le clavier, la caméra et la géolocalisation sur appareil. Envisager les plugins Capacitor Camera, Geolocation et Preferences/Filesystem selon les besoins ; ne pas stocker les images volumineuses dans Preferences.

Cette étape ne contient ni React, ni Ionic, ni Capacitor : ils seront introduits après validation du design.

Référence Bootstrap : https://getbootstrap.com/docs/5.3/customize/sass/
