# Géolocalisation et géocodage inverse

## Objectif (série 2, exercice 1)

Afficher la région et le pays dans le menu, à côté de Profil, sans interroger systématiquement l'API externe lors d'une réouverture.

## Emplacement

- `index.html` : élément `#user-location`, initialement vide.
- `script.js` : section `EXERCICE 1 : GEOLOCALISATION ET CACHE`.

## API et fonctions

| Fonction | Rôle |
| --- | --- |
| `getUserLocation()` | Obtient les coordonnées via `navigator.geolocation.getCurrentPosition()` et renvoie une Promise |
| `getAddress(latitude, longitude)` | Appelle Nominatim et construit le libellé région, pays |
| `setLocationMenuItem()` | Obtient la position, résout l'adresse, affiche puis enregistre le résultat |
| `loadLocationMenuItem()` | Vérifie le cache avant toute demande de position ou appel Nominatim |

### Position et adresse

La géolocalisation est une API du navigateur : elle utilise les moyens de localisation disponibles sur l'appareil, pas nécessairement le GPS. Le code demande une précision non élevée (`enableHighAccuracy: false`), attend au plus 15 secondes et accepte une position navigateur datant de moins d'environ une minute (`maximumAge: 60000`).

Nominatim effectue le **géocodage inverse** : coordonnées géographiques vers adresse lisible. L'appel utilise `fetch()`, un délai maximal de 10 secondes via `AbortSignal.timeout(10000)` et une URL de la forme :

```text
https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=...&lon=...&addressdetails=1&accept-language=fr&zoom=10
```

La région est extraite de `address.state`, `province`, `region` ou `county` (première valeur disponible). Le pays provient de `address.country`. Si la région manque, le pays seul est affiché. Sans pays, l'opération échoue. L'attribution OpenStreetMap figure dans l'attribut `title` de l'élément.

## Cache de 24 heures

Extraits de `script.js` :

```js
const LOCATION_KEY = 'bookswap-location';
const CACHE_DURATION = 24 * 60 * 60 * 1000;
```

Après un appel réussi :

```js
saveLocal(LOCATION_KEY, JSON.stringify({label, timestamp: Date.now()}));
```

Au chargement, `loadLocationMenuItem()` lit le JSON et calcule `Date.now() - cached.timestamp`. Si le libellé est une chaîne et si l'âge est compris entre zéro inclus et 24 h exclues, il l'affiche directement. Sinon, `setLocationMenuItem()` relance le processus. Le cache invalide ou absent suit également ce chemin.

```text
Ouverture → Cache valide ? → Oui : affichage direct
                         └→ Non : position → Nominatim → affichage + cache
```

Ce mécanisme est une **mise en cache avec expiration**. `localStorage` n'expire pas automatiquement : la durée est contrôlée par notre code. Le cache conserve le libellé et sa date, pas les coordonnées. Si l'utilisateur voyage, le libellé peut rester ancien jusqu'à expiration.

## Vérification

- Autoriser la position sur localhost/HTTPS ; vérifier le libellé dans le menu.
- Recharger : aucun nouvel appel Nominatim si le cache est valide.
- Dans la console, simuler une expiration :

```js
const loc = JSON.parse(localStorage.getItem('bookswap-location'));
loc.timestamp = Date.now() - 25 * 60 * 60 * 1000;
localStorage.setItem('bookswap-location', JSON.stringify(loc));
location.reload();
```

À exécuter après une localisation réussie. Pour effacer le cache : `localStorage.removeItem('bookswap-location')`.

## Limites

Permission requise, contexte sécurisé et connexion Internet pour Nominatim. Les erreurs donnent « Localisation refusée » ou « Localisation indisponible ». Pas de suivi continu ni de récupération de l'ancien libellé expiré si l'appel échoue. Les coordonnées sont transmises au service externe ; avant publication, prévoir information utilisateur, attribution visible et vérification des conditions d'utilisation du service.
