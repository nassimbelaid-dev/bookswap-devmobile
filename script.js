// script.js

const books = [
    {
        title: "Le Petit Prince",
        author: "Antoine de Saint-Exupéry",
        description: "Un conte philosophique sur l'amitié et l'amour",
        image: "/assets/covers/petit-prince.svg"
    },
    {
        title: "1984",
        author: "George Orwell",
        description: "Un roman dystopique sur la surveillance de masse",
        image: "/assets/covers/1984.svg"
    },
    {
        title: "L'Étranger",
        author: "Albert Camus",
        description: "Un roman sur l'absurdité de l'existence",
        image: "/assets/covers/etranger.svg"
    },
    {
        title: "Les Misérables",
        author: "Victor Hugo",
        description: "L'histoire de Jean Valjean dans la France du XIXe siècle",
        image: "/assets/covers/miserables.svg"
    },
    {
        title: "Le Rouge et le Noir",
        author: "Stendhal",
        description: "L'ascension sociale de Julien Sorel",
        image: "/assets/covers/rouge-noir.svg"
    },
    {
        title: "Madame Bovary",
        author: "Gustave Flaubert",
        description: "Le roman d'une femme insatisfaite",
        image: "/assets/covers/bovary.svg"
    }
];

// Fonction d'affichage des livres
function displayBooks(bookList) {

    const booksGrid = document.querySelector('.books-grid');

    // Vider la grille avant affichage
    booksGrid.innerHTML = '';

    bookList.forEach(book => {

        // Créer une colonne Bootstrap
        const column = document.createElement('div');
        column.classList.add('col-12', 'col-sm-6', 'col-lg-4', 'book-column');

        // Créer la carte
        const bookCard = document.createElement('div');
        bookCard.classList.add(
            'card',
            'book-card',
            'h-100'
        );

        // Ajouter le contenu de la carte
        const image = document.createElement('img');
        image.src = book.image;
        image.alt = book.title;
        image.loading = 'lazy';
        const media = document.createElement('div');
        media.classList.add('book-media');
        media.appendChild(image);

        const cardBody = document.createElement('div');
        cardBody.classList.add('card-body', 'd-flex', 'flex-column');

        const title = document.createElement('h3');
        title.classList.add('card-title', 'h5');
        title.textContent = book.title;

        const author = document.createElement('p');
        author.classList.add('author', 'mb-2');
        author.textContent = book.author;

        const description = document.createElement('p');
        description.classList.add('description', 'card-text');
        description.textContent = book.description;

        cardBody.appendChild(title);
        cardBody.appendChild(author);
        cardBody.appendChild(description);

        bookCard.appendChild(media);
        bookCard.appendChild(cardBody);

        // Ajouter la carte dans la colonne
        column.appendChild(bookCard);

        // Ajouter la colonne dans la grille
        booksGrid.appendChild(column);

    });
}

// Afficher les livres
displayBooks(books);



// ===== EXERCICE 1 : GEOLOCALISATION ET CACHE =====
const locationInfo = document.querySelector('#user-location');
const LOCATION_KEY = 'bookswap-location';
const CACHE_DURATION = 24 * 60 * 60 * 1000;
function readLocal(key) {
    try { return localStorage.getItem(key); } catch { return null; }
}
function saveLocal(key, value) {
    try { localStorage.setItem(key, value); return true; } catch { return false; }
}
function getUserLocation() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) return reject(new Error('Géolocalisation indisponible'));
        navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: false, timeout: 15000, maximumAge: 60000
        });
    });
}
async function getAddress(latitude, longitude) {
    const url = new URL('https://nominatim.openstreetmap.org/reverse');
    url.search = new URLSearchParams({format: 'jsonv2', lat: latitude, lon: longitude,
        addressdetails: '1', 'accept-language': 'fr', zoom: '10'});
    const response = await fetch(url, {signal: AbortSignal.timeout(10000)});
    if (!response.ok) throw new Error('Erreur API');
    const {address = {}} = await response.json();
    const region = address.state || address.province || address.region || address.county || '';
    const country = address.country || '';
    if (!country) throw new Error('Adresse indisponible');
    return [region, country].filter(Boolean).join(', ');
}
// Fonction demandée : récupérer la position, interroger l'API, afficher et mémoriser.
async function setLocationMenuItem() {
    locationInfo.textContent = 'Localisation en cours...';
    try {
        const {coords} = await getUserLocation();
        const label = await getAddress(coords.latitude, coords.longitude);
        locationInfo.textContent = label;
        locationInfo.title = '© OpenStreetMap contributors (Nominatim)';
        saveLocal(LOCATION_KEY, JSON.stringify({label, timestamp: Date.now()}));
    } catch (error) {
        locationInfo.textContent = error.code === 1 ? 'Localisation refusée' : 'Localisation indisponible';
    }
}
// Vérifier le cache AVANT tout accès GPS/API.
function loadLocationMenuItem() {
    try {
        const cached = JSON.parse(readLocal(LOCATION_KEY));
        const age = cached ? Date.now() - cached.timestamp : Infinity;
        if (cached && typeof cached.label === 'string' && age >= 0 && age < CACHE_DURATION) {
            locationInfo.textContent = cached.label;
            locationInfo.title = '© OpenStreetMap contributors (Nominatim)';
            return;
        }
    } catch { /* Cache invalide : récupérer une nouvelle position. */ }
    return setLocationMenuItem();
}
loadLocationMenuItem();

// ===== EXERCICE 2 : CAMERA REUTILISABLE (LIVRE ET PROFIL) =====
function setupCamera(panel, storageKey, shouldSave, facingMode) {
    const video = panel.querySelector('video');
    const canvas = panel.querySelector('canvas');
    const open = panel.querySelector('.open-camera');
    const capture = panel.querySelector('.take-photo');
    const restore = panel.querySelector('.restore-photo');
    const status = panel.querySelector('.camera-status');
    let stream = null, photo = null, generation = 0;
    function refreshRestore() {
        restore.classList.toggle('d-none', !readLocal(storageKey));
    }
    function stopCamera() {
        generation++;
        if (stream) stream.getTracks().forEach(track => track.stop());
        stream = null;
        video.srcObject = null;
        video.classList.add('d-none');
        capture.classList.add('d-none');
        capture.disabled = true;
        open.disabled = false;
        canvas.classList.toggle('d-none', !photo);
    }
    function reset() {
        stopCamera();
        photo = null;
        canvas.classList.add('d-none');
        status.textContent = '';
        refreshRestore();
    }
    open.addEventListener('click', async () => {
        stopCamera();
        const requestId = generation;
        open.disabled = true;
        status.textContent = 'Ouverture de la caméra...';
        try {
            if (!navigator.mediaDevices?.getUserMedia) throw new Error('Caméra indisponible');
            const nextStream = await navigator.mediaDevices.getUserMedia({
                video: {facingMode: {ideal: facingMode}}, audio: false
            });
            // Fermer le flux si le formulaire a été fermé pendant l'autorisation.
            if (requestId !== generation) {
                nextStream.getTracks().forEach(track => track.stop());
                return;
            }
            stream = nextStream;
            video.srcObject = stream;
            video.classList.remove('d-none');
            await video.play();
            if (requestId !== generation) return;
            canvas.classList.add('d-none');
            capture.classList.remove('d-none');
            capture.disabled = false;
            status.textContent = 'Cadrez la photo, puis cliquez sur Capturer.';
        } catch {
            if (requestId !== generation) return;
            stopCamera();
            status.textContent = 'Caméra inaccessible : vérifiez les permissions et HTTPS/localhost.';
        }
    });
    capture.addEventListener('click', () => {
        if (!video.videoWidth || !video.videoHeight) return;
        // Réduire la taille pour éviter de saturer localStorage.
        const scale = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight));
        canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
        canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
        canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
        photo = canvas.toDataURL('image/jpeg', 0.8);
        stopCamera();
        status.textContent = shouldSave()
            ? (saveLocal(storageKey, photo) ? 'Photo capturée et enregistrée localement.' : 'Photo capturée, stockage local indisponible.')
            : 'Photo capturée.';
        refreshRestore();
    });
    restore.addEventListener('click', () => {
        const saved = readLocal(storageKey);
        if (!saved) return;
        stopCamera();
        const requestId = generation;
        const image = new Image();
        image.onload = () => {
            if (requestId !== generation) return;
            canvas.width = image.width;
            canvas.height = image.height;
            canvas.getContext('2d').drawImage(image, 0, 0);
            photo = saved;
            canvas.classList.remove('d-none');
            status.textContent = 'Photo locale restaurée.';
        };
        image.onerror = () => { status.textContent = 'Photo locale illisible.'; };
        image.src = saved;
    });
    refreshRestore();
    return {reset, stopCamera, getPhoto: () => photo,
        getBlob: () => photo ? new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.8)) : Promise.resolve(null)};
}

const shareModal = document.querySelector('#shareModal');
const profileModal = document.querySelector('#profileModal');
const shareForm = document.querySelector('#shareForm');
const shareStatus = document.querySelector('#shareStatus');
const submitBook = document.querySelector('#submitBook');
const bookCamera = setupCamera(document.querySelector('#bookCamera'), 'bookswap-cover',
    () => document.querySelector('#saveCover').checked, 'environment');
const profileCamera = setupCamera(document.querySelector('#profileCamera'), 'bookswap-profile', () => true, 'user');

let sending = false;
shareModal.addEventListener('hide.bs.modal', event => {
    if (sending) event.preventDefault();
    else bookCamera.stopCamera();
});
shareModal.addEventListener('hidden.bs.modal', () => {
    shareForm.reset(); bookCamera.reset(); shareStatus.textContent = '';
});
profileModal.addEventListener('hide.bs.modal', () => profileCamera.stopCamera());
profileModal.addEventListener('hidden.bs.modal', () => profileCamera.reset());
profileModal.addEventListener('shown.bs.modal', () => {
    const restore = profileModal.querySelector('.restore-photo');
    if (!restore.classList.contains('d-none')) restore.click();
});

// Formulaire -> FormData -> POST -> Success / Failure.
shareForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending) return;
    if (!bookCamera.getPhoto()) {
        shareStatus.textContent = 'Prenez une photo de couverture avant de partager.';
        return;
    }
    sending = true;
    submitBook.disabled = true;
    shareStatus.textContent = 'Envoi en cours...';
    bookCamera.stopCamera();
    const data = new FormData(shareForm);
    const controls = [...shareForm.querySelectorAll('input, textarea, .open-camera, .restore-photo')];
    controls.forEach(control => control.disabled = true);
    try {
        const blob = await bookCamera.getBlob();
        if (!blob) throw new Error('Photo indisponible');
        data.append('cover', blob, 'couverture.jpg');
        const response = await fetch('/api/books', {method: 'POST', body: data, signal: AbortSignal.timeout(15000)});
        const result = await response.json();
        if (!response.ok || result.status !== 'Success') throw new Error(result.message || 'Envoi refusé par le serveur.');
        if (!books.some(book => book.id === result.book.id)) books.unshift(result.book);
        displayBooks(books);
        sending = false;
        bootstrap.Modal.getOrCreateInstance(shareModal).hide();
    } catch (error) {
        shareStatus.textContent = `Échec : ${error.message}. Vous pouvez réessayer.`;
    } finally {
        sending = false;
        submitBook.disabled = false;
        controls.forEach(control => control.disabled = false);
    }
});

// Récupérer les livres acceptés lors d'un rechargement.
fetch('/api/books').then(response => {
    if (!response.ok) throw new Error('Erreur serveur');
    return response.json();
}).then(sharedBooks => {
    const knownIds = new Set(books.map(book => book.id).filter(Boolean));
    books.unshift(...sharedBooks.filter(book => !knownIds.has(book.id)));
    displayBooks(books);
}).catch(() => { /* Les livres de démonstration restent disponibles. */ });
