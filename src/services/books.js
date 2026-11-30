const apiBase = (import.meta.env?.VITE_API_URL || '').replace(/\/$/, '');
export async function fetchBooks() {
  const response = await fetch(`${apiBase}/api/books`, {signal: AbortSignal.timeout(15000)});
  if (!response.ok) throw new Error('Erreur serveur');
  return response.json();
}
export async function shareBook(data) {
  const response = await fetch(`${apiBase}/api/books`, {method: 'POST', body: data, signal: AbortSignal.timeout(15000)});
  const result = await response.json();
  if (!response.ok || result.status !== 'Success' || !result.book) throw new Error(result.message || 'Envoi refusé par le serveur.');
  return result.book;
}
