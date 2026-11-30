# 04 — Géolocalisation et cache de 24 heures

## Ce qui change

Avant, `script.js` contenait `locationInfo = document.querySelector('#user-location')` et écrivait dans `locationInfo.textContent`. Maintenant, `src/services/location.js` calcule et retourne un libellé ; `src/hooks/useLocation.js` le transforme en état React et `Header.jsx` l'affiche via une prop. Les noms `setLocationMenuItem` et `loadLocationMenuItem` sont conservés pour répondre au TP.

## Flux de fonctionnement

```mermaid
flowchart TD
 A[Montage App / useLocation] --> B[loadLocationMenuItem]
 B --> C{Cache valide ?}
 C -->|Oui| D[Retourner le libellé]
 C -->|Non| E[getUserLocation]
 E --> F[getAddress / Nominatim]
 F --> G[Enregistrer libellé et timestamp]
 G --> D
 D --> H[setState puis Header]
 E -->|Erreur| I[Message dans le menu]
 F -->|Erreur| I
```

## Service : GPS puis géocodage inverse

`getUserLocation()` enveloppe `navigator.geolocation.getCurrentPosition` dans une promesse pour permettre `await`. La localisation n'est pas forcément GPS : le navigateur choisit les sources disponibles. Options : `enableHighAccuracy: false`, délai maximal de 15 s, `maximumAge: 60000` (cache interne de position du navigateur de 60 s, distinct du cache métier).

`getAddress(latitude, longitude)` construit une URL vers `https://nominatim.openstreetmap.org/reverse` avec `format=jsonv2`, `lat`, `lon`, `addressdetails=1`, `accept-language=fr`, `zoom=10`. `fetch` a un timeout de 10 s. Le service choisit `state`, `province`, `region` ou `county`, exige `country` et retourne la chaîne région/pays. Les coordonnées sont donc transmises à Nominatim ; elles ne sont pas enregistrées par ce code dans localStorage. L'attribution OpenStreetMap est placée dans le `title` de l'élément du menu. Vérifier les conditions d'usage et l'attribution visible avant un déploiement public.

```js
export async function setLocationMenuItem() {
  const {coords} = await getUserLocation();
  const label = await getAddress(coords.latitude, coords.longitude);
  saveLocal(LOCATION_KEY, JSON.stringify({label, timestamp: Date.now()}));
  return label;
}
```

## Cache : évite GPS et API pendant 24 h

`LOCATION_KEY` vaut `bookswap-location`. `CACHE_DURATION` vaut `24 * 60 * 60 * 1000` (millisecondes). `cachedLocation(now)` parse le JSON, vérifie que le libellé est non vide, le timestamp fini et l'âge compris entre 0 inclus et 24 h exclues. Les timestamps futurs et données malformées sont invalides. L'heure de référence est celle du client. Le stockage n'expire pas automatiquement : c'est notre code qui décide.

```js
let pending;
export function loadLocationMenuItem() {
  const cached = cachedLocation();
  if (cached) return Promise.resolve(cached);
  if (!pending) pending = setLocationMenuItem().finally(() => { pending = null; });
  return pending;
}
```

`pending` mutualise les demandes simultanées dans la même instance de module : si deux appels arrivent avant la réponse, ils partagent la même promesse. `finally` remet `pending` à zéro, même si la requête échoue. Ce mécanisme est nouveau par rapport au script historique. Il ne synchronise pas des onglets différents.

## Hook et affichage

`useLocation()` crée `{label: ''}` via `useState`, passe à « Localisation en cours... » au montage, puis renseigne le libellé et `ATTRIBUTION`. En cas de refus (`error.code === 1`), il affiche « Localisation refusée » ; sinon « Localisation indisponible ». Le nettoyage de l'effet protège contre les mises à jour tardives, sans annuler le GPS/la requête en cours.

`App` passe `location.label` à `Header`, dont le `<span id="user-location">` affiche `{location}` avec `aria-live="polite"`. Le menu n'est plus modifié manuellement par le service.

## Validation

Sur localhost/HTTPS, autoriser la position. Vérifier la valeur dans DevTools > Application > Local Storage et recharger sur la même origine. Pour simuler une expiration :

```js
const item = JSON.parse(localStorage.getItem('bookswap-location'));
if (item) {
  item.timestamp = Date.now() - 25 * 60 * 60 * 1000;
  localStorage.setItem('bookswap-location', JSON.stringify(item));
  location.reload();
}
```

Sur un cache valide, aucun appel GPS/Nominatim n'est nécessaire au chargement. Le cache n'est pas rafraîchi automatiquement pendant une page ouverte plus de 24 h : il est vérifié au prochain appel. Un déplacement n'est pas pris en compte avant expiration. Le test automatisé simule le navigateur et Nominatim, pas la localisation réelle.
