# 07 — Stockage local et persistance

## Ce que React change (et ne change pas)

React n'est pas une base de données. `useState` conserve un état en mémoire tant que le composant existe ; `useRef` conserve une valeur mutable entre rendus ; `localStorage` conserve des chaînes au-delà d'un rechargement ou d'une fermeture de page. L'ancien `script.js` contenait les fonctions de stockage ; elles sont maintenant isolées dans `src/services/storage.js` :

```js
export function readLocal(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
export function saveLocal(key, value) {
  try { localStorage.setItem(key, value); return true; } catch { return false; }
}
```

Ces wrappers protègent l'application contre les restrictions d'accès ou la saturation du quota. Le retour `false` indique qu'une sauvegarde n'a pas abouti. `readLocal` renvoie `null` pour une clé absente ou inaccessible. Ils ne constituent pas un mécanisme de chiffrement.

## Clés conservées

| Clé | Valeur | Écriture | Lecture |
|---|---|---|---|
| `bookswap-location` | JSON `{label, timestamp}` | `setLocationMenuItem` | `cachedLocation` |
| `bookswap-cover` | Chaîne `data:image/jpeg;base64,...` | `useCamera.capture` si case cochée | `useCamera.restore` |
| `bookswap-profile` | Data URL JPEG | `useCamera.capture` du profil | `useCamera.restore`, automatiquement à l'ouverture du profil |

Le timestamp est une valeur numérique en millisecondes. Le cache expire logiquement après 24 h, mais la clé n'est pas supprimée automatiquement. Les photos n'ont pas d'expiration. Une nouvelle sauvegarde écrase la précédente de la même clé. Décocher la conservation locale ne supprime pas une ancienne couverture enregistrée. Aucun historique des photos n'est conservé.

## Origine et différence entre environnements

Le stockage web est séparé par origine (protocole, hôte, port). `http://localhost:3000` et `http://localhost:5173` n'utilisent pas le même localStorage. Il est donc normal de devoir refaire le GPS ou prendre une nouvelle photo après migration vers Vite. `127.0.0.1` constitue aussi un autre hôte. Le build servi par Express au port 3000 pourra retrouver les anciennes clés s'il utilise la même origine que la version historique.

## Stockage serveur versus stockage client

Le backend conserve les livres dans le tableau `sharedBooks`. Ils restent visibles après actualisation via GET tant que le processus serveur reste actif, mais sont perdus au redémarrage. Les six exemples sont du code statique. Les photos locales ne suffisent pas à enregistrer un livre dans le catalogue et ne sont pas synchronisées entre appareils. Une photo est envoyée seulement par le formulaire de partage ; le profil reste local.

## Inspecter et tester

DevTools > Application > Local Storage > origine active. Pour retirer une seule donnée pendant une démonstration, utiliser `localStorage.removeItem('bookswap-location')` ou la clé photo voulue. Éviter `clear()` si d'autres données de l'application doivent rester. Le code n'a pas encore d'interface de suppression des photos. Tester les permissions, stockage bloqué, rechargement, nouvelle origine.

## Limites et évolution mobile

localStorage est synchrone et de capacité limitée ; Base64 augmente le volume. La réduction à 640 px limite le risque, sans garantie de quota. Les photos sont accessibles aux scripts de l'origine et ne sont pas chiffrées par le projet. Ne pas y stocker des secrets. Pour la future version Capacitor, envisager Preferences pour de petites valeurs (cache/préférences) et Filesystem pour les images, avec une politique de suppression. Aucun plugin de stockage natif n'est encore installé. La séparation dans `storage.js` facilite une adaptation, mais le passage à des API asynchrones nécessitera aussi d'adapter les consommateurs.
