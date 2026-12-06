import { useState, useRef } from 'react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Catalogue from './components/Catalogue.jsx';
import BookCard from './components/BookCard.jsx';
import { useLocation } from './hooks/useLocation.js';
import { useBooks } from './hooks/useBooks.js';

import ShareModal from "./components/ShareModal.jsx";
import ProfileModal from "./components/ProfileModal.jsx";

export default function App() {
  const shareRef = useRef(null), profileRef = useRef(null);
  const location = useLocation();
  const { books, addBook } = useBooks();
  const [query, setQuery] = useState('');
  const needle = query.trim().toLocaleLowerCase('fr');
  const visible = books.filter(book => `${book.title} ${book.author}`.toLocaleLowerCase('fr').includes(needle));
  return <>
    <Header location={location.label} locationAttribution={location.attribution} onProfile={() => profileRef.current?.show()} />
    <main className="container-fluid page-shell pb-5">
      <Hero onShare={() => shareRef.current?.show()} />
      <Catalogue query={query} onQueryChange={setQuery}>
        {visible.map(book => <BookCard key={book.id || book.title} book={book} />)}
        {!visible.length && <p className="w-100 text-body-secondary">Aucun livre trouvé.</p>}
      </Catalogue>
    </main>
    <ShareModal ref={shareRef} onShared={book => { addBook(book); setQuery(''); }} />
    <ProfileModal ref={profileRef} />
  </>;
}
