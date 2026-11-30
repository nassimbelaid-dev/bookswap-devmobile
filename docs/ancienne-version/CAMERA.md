# Caméra, canvas et factorisation

## Objectif (série 2, exercice 2)

Capturer la couverture d'un livre et une photo de profil, afficher le résultat dans un canvas et réutiliser la même logique pour les deux interfaces.

## Emplacement et technologies

- `index.html` : sections `#bookCamera` et `#profileCamera`, chacune avec un `video`, un `canvas` et les boutons ouvrir, capturer, restaurer.
- `script.js` : fonction `setupCamera(panel, storageKey, shouldSave, facingMode)`.
- `scss/_components.scss` : styles de la caméra et de l'aperçu.

API natives du navigateur : `navigator.mediaDevices.getUserMedia()`, `MediaStream`, Canvas 2D, `localStorage`. Aucun paquet caméra supplémentaire.

## Ouverture et capture

1. Le clic sur `.open-camera` demande un flux vidéo sans audio :

```js
const nextStream = await navigator.mediaDevices.getUserMedia({
    video: {facingMode: {ideal: facingMode}}, audio: false
});
```

2. Le flux est associé à `video.srcObject` et lancé avec `video.play()`. Le bouton Capturer devient disponible.
3. Le clic sur `.take-photo` réduit les dimensions à un maximum de 640 px sur le côté le plus long (sans agrandir les petites images), puis dessine l'image courante :

```js
canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
photo = canvas.toDataURL('image/jpeg', 0.8);
```

4. La photo JPEG est affichée dans le canvas ; le flux est arrêté. Selon `shouldSave()`, la Data URL est aussi sauvegardée localement.
5. `getBlob()` transforme le canvas en Blob JPEG via `canvas.toBlob()` pour l'envoi du livre. Le profil n'est pas envoyé au serveur.

## Factorisation (réponse à la question 5)

La logique caméra est regroupée dans une seule fonction configurable, plutôt que dupliquée dans deux traitements.

```js
const bookCamera = setupCamera(document.querySelector('#bookCamera'), 'bookswap-cover',
    () => document.querySelector('#saveCover').checked, 'environment');
const profileCamera = setupCamera(document.querySelector('#profileCamera'), 'bookswap-profile', () => true, 'user');
```

| Paramètre | Utilité |
| --- | --- |
| `panel` | Sélectionne les éléments de l'interface concernée |
| `storageKey` | Sépare les photos locales de profil et couverture |
| `shouldSave` | Fonction qui décide de la sauvegarde locale au moment de la capture |
| `facingMode` | Préférence caméra arrière (`environment`) ou avant (`user`) |

`ideal` exprime une préférence, pas une obligation. Chaque appel possède son propre état (`stream`, `photo`, `generation`) grâce à une fermeture JavaScript (closure). La fonction retourne `reset`, `stopCamera`, `getPhoto` et `getBlob`.

Cette opération est une **factorisation**, forme de refactorisation, respectant le principe DRY (Don't Repeat Yourself). Une modification commune ne doit être faite qu'une fois.

## Restauration et arrêt du flux

`stopCamera()` arrête toutes les pistes avec `stream.getTracks().forEach(track => track.stop())`, libère `video.srcObject` et actualise l'interface. Les événements Bootstrap `hide.bs.modal` et `hidden.bs.modal` arrêtent/réinitialisent les caméras. La variable `generation` invalide les opérations asynchrones anciennes, notamment si l'utilisateur ferme la modale pendant la demande d'autorisation.

Le bouton `.restore-photo` lit la Data URL, crée un objet `Image`, puis la redessine dans le canvas. Le profil tente cette restauration à l'ouverture de sa modale. Une restauration de couverture reste manuelle.

## Vérification et limites

Tester l'autorisation, la capture, la restauration, la fermeture pendant une demande et l'absence de flux après fermeture. Vérifier dans un navigateur avec caméra réelle et sur HTTPS ou localhost. Sur mobile, une adresse IP locale en HTTP n'est généralement pas un contexte sécurisé. La photo locale est la dernière capture par type, non un album ; une case décochée n'efface pas une ancienne photo. Aucun accès direct à la galerie native n'est implémenté.
