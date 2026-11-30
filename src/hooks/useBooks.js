import { useEffect, useState } from 'react';
import { demoBooks } from '../data/books.js';
import { fetchBooks } from '../services/books.js';
export function mergeBooks(current, incoming) {
  const known = new Set(current.map(b => b.id).filter(Boolean));
  return [...incoming.filter(b => { if (known.has(b.id)) return false; if (b.id) known.add(b.id); return true; }), ...current];
}
export function useBooks() {
  const [books, setBooks] = useState(demoBooks);
  useEffect(() => {
    let active = true;
    fetchBooks().then(items => { if (active) setBooks(old => mergeBooks(old, items)); }).catch(() => {});
    return () => { active = false; };
  }, []);
  return { books, addBook: book => setBooks(old => mergeBooks(old, [book])) };
}
