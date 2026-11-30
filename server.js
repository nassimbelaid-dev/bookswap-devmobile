const express = require('express');
const path = require('path');
const { randomUUID } = require('node:crypto');
const app = express();
const PORT = process.env.PORT || 3000;
const sharedBooks = []; // Stockage en mémoire pour ce TP.

// Conserver l'alias Bootstrap de la série 1.
app.use('/bootstrap', express.static(path.join(__dirname, 'node_modules/bootstrap/dist')));
app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/index.html', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/styles.css', (req, res) => res.sendFile(path.join(__dirname, 'styles.css')));
app.get('/script.js', (req, res) => res.sendFile(path.join(__dirname, 'script.js')));
app.get('/api/books', (req, res) => res.json(sharedBooks));

// Node 22 : Request.formData() lit le multipart sans dépendance supplémentaire.
app.post('/api/books', express.raw({type: 'multipart/form-data', limit: '5mb'}), async (req, res) => {
    try {
        if (!Buffer.isBuffer(req.body)) throw new Error('FormData attendu');
        const request = new Request('http://localhost/api/books', {
            method: 'POST', headers: {'content-type': req.headers['content-type']}, body: req.body
        });
        const data = await request.formData();
        if (data.get('simulateFailure') === 'yes') {
            return res.status(400).json({status: 'Failure', message: 'Échec simulé pour le TP'});
        }
        const title = String(data.get('title') || '').trim();
        const author = String(data.get('author') || '').trim();
        const description = String(data.get('description') || '').trim();
        const cover = data.get('cover');
        if (!title || !author || !description || title.length > 150 || author.length > 150 || description.length > 1500 ||
            !(cover instanceof File) || cover.type !== 'image/jpeg' || !cover.size || cover.size > 2 * 1024 * 1024) {
            return res.status(400).json({status: 'Failure', message: 'Champs ou couverture invalides'});
        }
        const bytes = Buffer.from(await cover.arrayBuffer());
        if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
            return res.status(400).json({status: 'Failure', message: 'Image JPEG invalide'});
        }
        const book = {id: randomUUID(), title, author, description, image: `data:image/jpeg;base64,${bytes.toString('base64')}`};
        sharedBooks.unshift(book);
        res.status(201).json({status: 'Success', book});
    } catch {
        res.status(400).json({status: 'Failure', message: 'Impossible de lire les données'});
    }
});
app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    res.status(error.status || 500).json({status: 'Failure', message: 'Erreur de réception des données'});
});
app.listen(PORT, () => console.log(`Serveur lancé sur http://localhost:${PORT}`));
