import { useState } from 'react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Catalogue from './components/Catalogue.jsx';
import BookCard from './components/BookCard.jsx';
import { useLocation } from './hooks/useLocation.js';
import { useBooks } from './hooks/useBooks.js';

export default function App() {
  const location = useLocation();
  const { books, addBook } = useBooks();
  const [query, setQuery] = useState('');
  const needle = query.trim().toLocaleLowerCase('fr');
  const visible = books.filter(book => `${book.title} ${book.author}`.toLocaleLowerCase('fr').includes(needle));
  return <>
    <Header location={location.label} locationAttribution={location.attribution} />
    <main className="page-shell">
      <Hero />
      <Catalogue query={query} onQueryChange={setQuery}>
        {visible.map(book => <BookCard key={book.id || book.title} book={book} />)}
        {!visible.length && <p className="text-body-secondary">Aucun livre trouvé.</p>}
      </Catalogue>
    </main>
  </>;
}
