import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {cachedLocation, loadLocationMenuItem, CACHE_DURATION, LOCATION_KEY} from '../src/services/location.js';
import {readLocal, saveLocal} from '../src/services/storage.js';
let store;
beforeEach(() => {
  store = new Map();
  Object.defineProperty(globalThis, 'localStorage', {configurable:true, value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}});
});
test('cache valide : pas de GPS ou réseau', async () => {
  saveLocal(LOCATION_KEY, JSON.stringify({label:'Béjaïa, Algérie',timestamp:Date.now()}));
  assert.equal(await loadLocationMenuItem(), 'Béjaïa, Algérie');
});
test('cache expiré, futur ou malformé', () => {
  const now = Date.now();
  for (const timestamp of [now-CACHE_DURATION, now+1, 'incorrect']) {
    saveLocal(LOCATION_KEY, JSON.stringify({label:'X',timestamp}));
    assert.equal(cachedLocation(now), null);
  }
  saveLocal(LOCATION_KEY, '{'); assert.equal(cachedLocation(now), null);
});
test('stockage indisponible', () => {
  Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('blocked')}});
  assert.equal(readLocal('x'), null); assert.equal(saveLocal('x','y'),false);
});
test('cache expiré : nouvel appel GPS et Nominatim, requêtes concurrentes mutualisées', async (t) => {
  saveLocal(LOCATION_KEY, JSON.stringify({label:'ancien',timestamp:Date.now()-CACHE_DURATION}));
  let gps=0, requests=0;
  const old = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{geolocation:{getCurrentPosition(ok){gps++;ok({coords:{latitude:36,longitude:5}})}}}});
  t.after(()=> { if(old) Object.defineProperty(globalThis,'navigator',old); else delete globalThis.navigator; });
  t.mock.method(globalThis,'fetch',async ()=>{requests++;return {ok:true,json:async()=>({address:{state:'Béjaïa',country:'Algérie'}})}});
  const results=await Promise.all([loadLocationMenuItem(),loadLocationMenuItem()]);
  assert.deepEqual(results,['Béjaïa, Algérie','Béjaïa, Algérie']); assert.equal(gps,1); assert.equal(requests,1); assert.equal(cachedLocation(),'Béjaïa, Algérie');
});
