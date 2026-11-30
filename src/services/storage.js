export function readLocal(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
export function saveLocal(key, value) {
  try { localStorage.setItem(key, value); return true; } catch { return false; }
}
