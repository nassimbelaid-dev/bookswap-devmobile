import { readLocal, saveLocal } from './storage.js';
export const LOCATION_KEY = 'bookswap-location';
export const CACHE_DURATION = 24 * 60 * 60 * 1000;
export const ATTRIBUTION = '© OpenStreetMap contributors (Nominatim)';
export function cachedLocation(now = Date.now()) {
  try {
    const cached = JSON.parse(readLocal(LOCATION_KEY));
    const age = now - cached?.timestamp;
    if (typeof cached?.label === 'string' && cached.label && Number.isFinite(cached.timestamp) && age >= 0 && age < CACHE_DURATION) return cached.label;
  } catch { /* cache invalide */ }
  return null;
}
export function getUserLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Géolocalisation indisponible'));
    navigator.geolocation.getCurrentPosition(resolve, reject, {enableHighAccuracy: false, timeout: 15000, maximumAge: 60000});
  });
}
export async function getAddress(latitude, longitude) {
  const url = new URL('https://nominatim.openstreetmap.org/reverse');
  url.search = new URLSearchParams({format:'jsonv2', lat:latitude, lon:longitude, addressdetails:'1', 'accept-language':'fr', zoom:'10'});
  const response = await fetch(url, {signal: AbortSignal.timeout(10000)});
  if (!response.ok) throw new Error('Erreur API');
  const {address = {}} = await response.json();
  const region = address.state || address.province || address.region || address.county || '';
  if (!address.country) throw new Error('Adresse indisponible');
  return [region, address.country].filter(Boolean).join(', ');
}
// Même nom métier que le TP, mais retourne le résultat plutôt que de modifier le DOM.
export async function setLocationMenuItem() {
  const {coords} = await getUserLocation();
  const label = await getAddress(coords.latitude, coords.longitude);
  saveLocal(LOCATION_KEY, JSON.stringify({label, timestamp: Date.now()}));
  return label;
}
let pending;
export function loadLocationMenuItem() {
  const cached = cachedLocation();
  if (cached) return Promise.resolve(cached);
  // Mutualise une requête en cours (remontage React, etc.).
  if (!pending) pending = setLocationMenuItem().finally(() => { pending = null; });
  return pending;
}
