# 06 — Modales Bootstrap et partage de livre

## Avant / après

L'ancien HTML contenait les deux modales et `script.js` leur attachait des événements DOM. Aujourd'hui `ShareModal.jsx` et `ProfileModal.jsx` décrivent leur contenu ; le hook `useBootstrapModal.js` encapsule le module impératif Bootstrap. Aucun paquet React-Bootstrap n'est utilisé.

## Adapter Bootstrap à React

```js
import Modal from 'bootstrap/js/dist/modal';
```

`useBootstrapModal()` crée une instance `new Modal(elementRef.current)` dans un effet. Il écoute `hide.bs.modal` (avant masquage, annulable), `hidden.bs.modal` (après), `shown.bs.modal` (après affichage). Le nettoyage retire les écouteurs et appelle `dispose()`. `callbacks.current` permet aux écouteurs d'appeler les callbacks du rendu courant sans recréer l'instance à chaque changement d'état. `triggerRef` mémorise l'élément actif avant ouverture ; après fermeture, le focus lui est rendu. Bootstrap gère fond, focus et transitions ; React gère le contenu.

`App` possède `shareRef` et `profileRef`. Les modales utilisent `forwardRef` et `useImperativeHandle` pour exposer `{show: modal.show}` ; `Hero` reçoit `onShare`, `Header` reçoit `onProfile`. Exemple : `onShare={() => shareRef.current?.show()}`. Les modales restent montées : fermeture Bootstrap ne signifie pas démontage React, d'où l'importance des callbacks de nettoyage.

## Formulaire

`ShareModal` contient titre, auteur et description (required, maxLength 150/150/1500), le panneau caméra, la case de conservation locale et la case `simulateFailure`. Les champs texte sont non contrôlés : leur valeur est lue à partir du formulaire HTML lors de l'envoi. `saveCover` est contrôlé (`checked` et `onChange`) car il pilote le hook. `sending` et `status` sont des états visuels ; `sendingRef` verrouille immédiatement l'opération, sans attendre un rendu.

## Envoi : déroulement exact

1. `onSubmit={submit}` intercepte l'envoi ; `event.preventDefault()` empêche le rechargement.
2. Si un envoi est en cours, la ref bloque le doublon ; si aucune capture n'est disponible, un message apparaît.
3. `new FormData(event.currentTarget)` lit les champs avant leur désactivation. Les champs désactivés ne sont pas inclus par FormData. La case `simulateFailure` fournit `yes` uniquement si cochée ; `saveCover` n'a pas de `name` et n'est pas transmise.
4. Le formulaire passe en envoi, le flux est stoppé, `camera.getBlob()` récupère la photo.
5. `data.append('cover', blob, 'couverture.jpg')` ajoute la couverture JPEG. `shareBook(data)` fait le POST via fetch.
6. En cas de succès, `onShared(book)` actualise le catalogue et efface la recherche. Le verrou est levé avant `modal.hide()` pour autoriser la fermeture.
7. En cas d'échec, `setStatus` affiche le message et le formulaire reste ouvert ; `finally` réactive les commandes.

Extrait de `ShareModal.jsx` :

```js
try {
  const blob = await camera.getBlob();
  if (!blob) throw new Error('Photo indisponible');
  data.append('cover', blob, 'couverture.jpg');
  const book = await shareBook(data);
  onShared(book);
  sendingRef.current = false;
  modal.hide();
} catch (error) { setStatus(`Échec : ${error.message}. Vous pouvez réessayer.`); }
finally { sendingRef.current = false; setSending(false); }
```

## Réponse serveur et fermeture

Dans `services/books.js`, `shareBook` utilise `fetch(..., {method: 'POST', body: data, signal: AbortSignal.timeout(15000)})`, parse le JSON puis exige `response.ok`, `result.status === 'Success'` et la présence de `result.book`. Le navigateur génère lui-même l'en-tête multipart et sa boundary : ne pas fixer Content-Type à la main.

Le bouton Fermer, le fieldset et Annuler sont désactivés pendant l'envoi ; `onHide` empêche également la fermeture par Échap ou clic sur le fond lorsque `sendingRef.current` est vrai. Hors envoi, la fermeture manuelle reste possible, même après un échec. `onHidden` réinitialise le formulaire, la case locale, la caméra et le statut. Les données locales déjà sauvegardées ne sont pas supprimées.

```mermaid
sequenceDiagram
 participant U as Utilisateur
 participant M as ShareModal
 participant S as Service books
 participant E as Express
 U->>M: Partager
 M->>S: FormData + Blob
 S->>E: POST /api/books
 alt Success
 E-->>S: HTTP 201 + book
 S-->>M: book
 M->>M: onShared puis hide
 else Failure
 E-->>S: HTTP 400 + message
 S-->>M: Erreur
 M->>M: Message, modale ouverte
 end
```

## À tester

Capturer, remplir les champs, cocher Failure et envoyer : aucune carte ajoutée, saisie conservée. Décocher et renvoyer : nouvelle carte puis fermeture. Vérifier le comportement sans photo et sans serveur. Une panne après acceptation serveur peut créer une incertitude (aucune clé d'idempotence) : le verrou évite les clics simultanés, pas les doublons après une relance réseau.
