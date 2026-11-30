# Stockage local et persistance

## Objectif

Conserver certaines données entre deux ouvertures de l'application web sans base de données : libellé de localisation et dernière photo de chaque type.

## API utilisée

`localStorage` (Web Storage API) stocke des paires clé-valeur sous forme de chaînes. Le stockage est propre à l'origine (protocole, hôte, port) et au navigateur/profil utilisé. Il peut persister après la fermeture de l'onglet mais peut être effacé ou bloqué. Il n'existe pas d'expiration automatique.

Dans `script.js`, les deux fonctions partagées évitent qu'une erreur de stockage ne bloque toute l'application :

```js
function readLocal(key) {
    try { return localStorage.getItem(key); } catch { return null; }
}
function saveLocal(key, value) {
    try { localStorage.setItem(key, value); return true; } catch { return false; }
}
```

## Données conservées

| Clé | Format | Quand ? |
| --- | --- | --- |
| `bookswap-location` | JSON : `{label, timestamp}` | Après un géocodage réussi ; validité applicative 24 h |
| `bookswap-cover` | Data URL JPEG | Après capture si la case `#saveCover` est cochée (par défaut) |
| `bookswap-profile` | Data URL JPEG | Après chaque capture de profil |

`JSON.stringify()` sérialise un objet en chaîne ; `JSON.parse()` le reconstruit. `canvas.toDataURL('image/jpeg', 0.8)` encode une photo sous forme de chaîne. La prochaine sauvegarde sous la même clé remplace la précédente.

La photo reste en mémoire dans la fermeture `setupCamera()` même si l'écriture locale échoue. La réduction à 640 px aide à limiter l'espace occupé, sans garantir qu'un quota de stockage sera disponible.

## Différence avec le stockage backend

Les livres partagés sont dans `sharedBooks` côté Express, pas dans `localStorage`. Ils persistent lors d'un rechargement tant que le serveur tourne, mais disparaissent au redémarrage. Le profil local ne constitue pas un compte utilisateur.

## Manipulation et vérification

Dans les outils de développement du navigateur : Application (ou Stockage) → Local Storage → origine du projet.

```js
localStorage.getItem('bookswap-location');
localStorage.removeItem('bookswap-location');
localStorage.removeItem('bookswap-cover');
localStorage.removeItem('bookswap-profile');
```

Effacer une photo puis rouvrir/recharger l'interface pour actualiser le bouton de restauration. Éviter `localStorage.clear()` qui efface toutes les clés de l'origine.

## Limites et suite mobile

Stockage synchrone, capacité limitée, données non chiffrées par l'application, accès par les scripts de la même origine. Ne pas y placer de secrets d'authentification. Pour la future application Capacitor, envisager un stockage de préférences pour de petites valeurs et un système de fichiers pour les images ; ces mécanismes ne sont pas encore intégrés.
