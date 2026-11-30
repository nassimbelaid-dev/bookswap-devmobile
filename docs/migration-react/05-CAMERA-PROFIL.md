# 05 — Caméra, profil et factorisation React

## Avant / après

Dans `script.js`, `setupCamera(panel, storageKey, shouldSave, facingMode)` cherchait les éléments du panneau avec `querySelector`, enregistrait des écouteurs de clic et changeait les classes CSS. La factorisation existait déjà. React la prolonge en séparant la logique du rendu : `src/hooks/useCamera.js` pilote la caméra ; `src/components/CameraPanel.jsx` affiche les boutons, la vidéo, le canvas et les messages. `ShareModal.jsx` et `ProfileModal.jsx` assemblent ces deux éléments.

```jsx
// ShareModal.jsx
const camera = useCamera({storageKey: 'bookswap-cover', facingMode: 'environment', shouldSave: saveCover});
// ProfileModal.jsx
const camera = useCamera({storageKey: 'bookswap-profile', facingMode: 'user'});
```

`environment` privilégie la caméra arrière, `user` la caméra avant (préférence `ideal`, non garantie). `shouldSave` vaut `true` par défaut : profil automatiquement stocké, couverture selon la case. Chaque appel possède son propre état et ses propres refs. Il ne s'agit pas d'un flux caméra global partagé.

## États et références

| Élément | Type | Rôle |
|---|---|---|
| `mode` | state | `idle`, `opening`, `live` ; contrôle les boutons et la vidéo |
| `status` | state | Message visible |
| `hasPhoto`, `hasSaved` | state | Affichage canvas et restauration |
| `videoRef`, `canvasRef` | ref | Accès direct aux éléments HTML |
| `streamRef` | ref | MediaStream courant |
| `photo` | ref | Data URL JPEG capturée ou restaurée |
| `generation` | ref | Identifiant d'opération permettant d'ignorer des résultats tardifs |

Un state déclenche le rendu, une ref non. La vidéo et le canvas sont des interfaces impératives que React ne redessine pas lui-même image par image. `CameraPanel` affecte `ref={videoRef}` et `ref={canvasRef}` aux éléments et affiche conditionnellement le bouton Capturer lorsque `mode === 'live'`.

## Ouverture

`open()` appelle `release()` pour nettoyer l'ancien flux, mémorise la génération, passe en `opening` et demande :

```js
const stream = await navigator.mediaDevices.getUserMedia({
  video: {facingMode: {ideal: facingMode}}, audio: false
});
```

Le navigateur demande l'autorisation. Si l'utilisateur ferme le formulaire pendant cette demande, `generation` change et le flux obtenu tardivement est immédiatement stoppé. Sinon, le hook affecte `video.srcObject = stream`, attend `video.play()` puis passe en `live`. L'élément vidéo possède `autoPlay`, `muted` et `playsInline`. Les erreurs deviennent un message de statut, sans planter l'application.

## Capture et canvas

`capture()` lit les dimensions réelles de la vidéo, réduit le côté le plus long à 640 px maximum sans agrandir l'image, puis dessine l'image courante :

```js
const scale = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight));
canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
const ctx = canvas.getContext('2d');
// Le code réel vérifie ctx avant de dessiner.
ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
photo.current = canvas.toDataURL('image/jpeg', 0.8);
```

La qualité JPEG demandée est 0.8 (ce n'est pas une taille garantie). Le hook signale la présence de la photo et arrête le flux. `saveLocal` peut conserver la Data URL dans le navigateur selon `shouldSave`. Pour l'envoi serveur, `getBlob()` utilise `canvas.toBlob(..., 'image/jpeg', 0.8)` : un Blob binaire est plus adapté à FormData. Le canvas reste affiché en mode `idle` si `hasPhoto` est vrai.

## Restaurer et libérer

`restore()` lit la clé locale, arrête le flux, charge la Data URL dans `new Image()` et la dessine sur le canvas après `onload`. La génération est vérifiée pour éviter qu'une ancienne image ne réapparaisse après fermeture. Le profil appelle aussi `camera.restore` quand la modale est affichée (`onShown`), la couverture via le bouton de restauration.

`release()` incrémente la génération, appelle `track.stop()` sur toutes les pistes, met `streamRef.current` et `video.srcObject` à null. `stop()` passe également en `idle`. `reset()` efface l'état de capture et le message, mais pas la photo sauvegardée. Le nettoyage `useEffect(() => release, [release])` libère le matériel lors du démontage. Le hook de modale appelle aussi stop lors du masquage et reset après fermeture.

## Pourquoi un hook et un composant ?

DRY : une modification du format ou du nettoyage bénéficie aux deux usages. `CameraPanel` évite de dupliquer le JSX. `useCamera` évite de dupliquer les états et le comportement. Les hooks sont une factorisation de logique avec état, pas une nouvelle API matérielle. La caméra reste `getUserMedia` du navigateur, pas le plugin Capacitor Camera.

## Démonstration et limites

Utiliser localhost ou HTTPS, autoriser la caméra, prendre une photo dans chaque modale, restaurer après rechargement. Fermer pendant la demande de permission et contrôler que l'indicateur caméra s'éteint. Tester aussi un refus. La sauvegarde n'est pas un fichier dans la galerie du téléphone ; elle est dans le stockage web. Le code ne contient pas de test automatisé de MediaStream ou de canvas réel. Sur une WebView native, la permission et la compatibilité devront être validées ; un plugin natif pourrait remplacer la capture sans modifier toute l'interface.
