# Formulaire de partage d'un livre

## Objectif (série 2, exercice 2)

Afficher un formulaire responsive, capturer une couverture, envoyer l'ensemble au backend et fermer la modale uniquement après un acquittement réussi lors de la soumission.

## Emplacement

- `index.html` : bouton Partager un livre, modale `#shareModal`, formulaire `#shareForm`, zone `#bookCamera`.
- `script.js` : écouteur `submit` de `shareForm` et événements de modale.
- `server.js` : `POST /api/books`.

Le formulaire est une modale Bootstrap centrée, défilable, plein écran sous le breakpoint `sm`. Les champs Titre, Auteur et Description sont obligatoires, avec longueurs maximales 150, 150 et 1500 caractères. La photo est contrôlée en JavaScript. La case de simulation d'échec sert à la démonstration du TP.

## Envoi des données

Le code empêche la soumission HTML classique avec `event.preventDefault()`. Il vérifie la présence d'une photo, protège contre les envois simultanés avec `sending`, arrête la caméra, puis construit les données avant de désactiver les contrôles.

Extraits du traitement :

```js
const data = new FormData(shareForm);
// ... désactivation temporaire des contrôles
const blob = await bookCamera.getBlob();
// ... contrôle de la présence du Blob
data.append('cover', blob, 'couverture.jpg');
const response = await fetch('/api/books', {
    method: 'POST', body: data, signal: AbortSignal.timeout(15000)
});
const result = await response.json();
```

`FormData` permet de regrouper texte et fichier dans la même requête `multipart/form-data`. Le navigateur construit automatiquement l'en-tête Content-Type avec son séparateur (boundary) : il ne faut pas le fixer manuellement côté client.

| Champ transmis | Type |
| --- | --- |
| `title`, `author`, `description` | Chaînes issues des champs nommés |
| `cover` | Blob JPEG ajouté explicitement |
| `simulateFailure` | `yes` si la case de test est cochée |

`saveCover` ne possède pas d'attribut `name` : il contrôle seulement la sauvegarde locale, il n'est pas envoyé.

## Acquittement

Le code vérifie `response.ok` et `result.status === 'Success'`. Si les deux sont vrais, il ajoute le livre renvoyé au catalogue (sans doublon d'identifiant), réaffiche les cartes et ferme la modale avec `bootstrap.Modal.getOrCreateInstance(shareModal).hide()`.

Si la réponse est `Failure`, non HTTP 2xx, invalide, ou si la requête échoue, un message est affiché. La modale reste ouverte et les données sont conservées pour réessayer. Le bloc `finally` réactive les contrôles. Pendant l'envoi, la fermeture est empêchée via `hide.bs.modal`. Hors envoi, l'utilisateur peut annuler manuellement ; `hidden.bs.modal` réinitialise alors le formulaire et la caméra.

## Démonstration

1. Ouvrir le formulaire, renseigner les champs et capturer une photo.
2. Cocher la simulation Failure : partager, vérifier le message et la modale ouverte.
3. Décocher : partager, vérifier la fermeture et le nouveau livre.
4. Recharger : vérifier la présence du livre tant que le serveur n'a pas redémarré.

Limite : pas de mécanisme d'idempotence serveur ; une réponse perdue après enregistrement puis un nouvel envoi peuvent créer un doublon.
