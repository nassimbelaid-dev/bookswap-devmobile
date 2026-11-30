# Vérifications et évolution progressive

## Procédure de vérification manuelle

Les scénarios ci-dessous sont à exécuter sur la version Sass. Ils ne constituent pas un rapport d'exécution de tests automatisés.

| Scénario | Résultat attendu |
| --- | --- |
| `npm ci`, `npm run sass:build`, `npm start` | Dépendances installées, CSS généré, serveur accessible |
| Ouvrir la page à 375, 768 et 1280 px | Respectivement 1, 2 et 3 colonnes ; navigation adaptée |
| Autoriser localisation | Région/pays ou pays affiché |
| Recharger avec cache valide | Aucun nouvel appel Nominatim |
| Expirer/supprimer le cache | Nouvelle demande de position et appel API si autorisé |
| Refuser la position | Message de refus ou indisponibilité |
| Capturer couverture | Canvas JPEG affiché, flux arrêté |
| Capturer profil puis rouvrir | Dernière photo locale restaurée |
| Partager avec simulation Failure | Message d'échec, formulaire ouvert et réutilisable |
| Partager normalement | HTTP 201, Success, fermeture, ajout au catalogue |
| Recharger puis redémarrer le serveur | Livre partagé visible avant redémarrage, absent après |
| Fermer une modale pendant une demande caméra | Pas de flux maintenu lorsque la demande se termine |

Sur Chrome/Edge, onglets Network et Application des outils de développement pour vérifier les appels API et localStorage. Utiliser localhost ou HTTPS pour la caméra et la localisation. Le script `npm test` actuel est un placeholder qui échoue volontairement ; aucune suite de tests automatisés n'est configurée. Cette documentation ne prétend pas avoir retesté l'application sur appareil réel.

## Évolution proposée (non implémentée)

### 1. Migration React

Conserver Express et le contrat `/api/books`. Créer un frontend React avec un outil de build adapté (par exemple Vite). Extraire les composants Navbar, Hero, BookGrid, BookCard, ShareBookForm, ProfileModal et CameraPanel. Transformer la liste de livres et les états du formulaire en états React. Isoler les services HTTP et de stockage, puis convertir la logique de localisation et caméra en hooks réutilisables. Prévoir le nettoyage des flux caméra au démontage. Éviter que Bootstrap JS et React pilotent simultanément la même modale.

### 2. Ionic React

Introduire les composants et la navigation Ionic selon les besoins mobiles. Réutiliser les couleurs, la typographie et les arrondis ; Sass reste utile, mais les variables Bootstrap ne personnalisent pas automatiquement les composants Ionic. Adapter les styles à leurs propriétés CSS et à leurs mécanismes de personnalisation. Bootstrap peut être conservé temporairement pendant la migration.

### 3. Capacitor

Capacitor embarque le frontend compilé dans une WebView native Android/iOS. Il ne transforme pas Express en serveur mobile : le backend doit rester accessible par le réseau. Prévoir une URL d'API configurable et HTTPS, vérifier les permissions caméra/localisation et remplacer ou adapter les API navigateur par des plugins natifs si nécessaire. Envisager Preferences pour de petites valeurs et Filesystem pour les images.

### 4. Validation mobile

Tester navigation, clavier, caméra, géolocalisation, stockage, connectivité et tailles d'écran sur appareils réels. La compilation iOS nécessite un environnement macOS/Xcode ; Android nécessite son environnement de build adapté. Aucun projet natif ni configuration Capacitor n'est présent dans la version actuelle.
