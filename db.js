// Connecta l'app amb Firebase (Firestore) i ho xifra tot abans d'enviar-ho.
import { firebaseConfig } from './firebase-config.js';
import { initializeApp } from './vendor/firebase-app.js';
import { initializeFirestore, getFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, collection, setDoc, deleteDoc, onSnapshot } from './vendor/firebase-firestore.js';
import * as X from './xifra.js';

const MEM = 'casa-despeses', deLink = s => (String(s).match(/casa=([A-Za-z0-9_-]{43})(?![A-Za-z0-9_-])/) || [])[1];
const desa = k => { try { localStorage.setItem(MEM, k); return true; } catch (_) { return false; } };
let desada = null; try { desada = localStorage.getItem(MEM); } catch (_) {}
const link = deLink(location.hash);
// La clau no es queda a la barra d'adreces ni a l'historial.
if (location.hash) history.replaceState(null, '', location.pathname + location.search);

const caixa = document.createElement('div'); caixa.id = 'casaBox';
const pinta = h => { caixa.innerHTML = `<div>${h}</div>`; document.body.appendChild(caixa); };
const entra = k => { desa(k); location.reload(); };
const surt = () => { throw new Error('esperant'); };

if (link && X.okClau(desada) && link !== desada) {
  pinta(`<h2>Vols canviar de casa?</h2><p>Aquest enllaç és d'una altra casa. Si no tens guardat l'enllaç de l'actual, perdràs l'accés a les seves dades.</p>
  <button class="btn" id="cbNo">Queda't a la casa actual</button><button class="btn ghost" id="cbSi">Obre l'altra casa</button>`);
  caixa.querySelector('#cbNo').onclick = () => location.reload(); caixa.querySelector('#cbSi').onclick = () => entra(link); surt();
}
const clau = link || desada;
if (!X.okClau(clau)) {
  pinta(`<h2>Despeses de casa</h2><p>Si ja la fas servir en un altre mòbil, enganxa aquí l'enllaç de casa.</p>
  <input id="cbIn" placeholder="https://…#casa=…" aria-label="Enllaç de casa" autocomplete="off"><div class="err" id="cbErr" role="alert"></div><button class="btn" id="cbOk">Entra</button>
  <p style="margin-top:18px">Si comences ara:</p><button class="btn ghost" id="cbNew">Crea una casa nova</button>`);
  caixa.querySelector('#cbOk').onclick = () => { const v = caixa.querySelector('#cbIn').value.trim(), k = deLink(v) || (X.okClau(v) ? v : null);
    if (k) entra(k); else caixa.querySelector('#cbErr').textContent = "Aquest enllaç no conté cap clau de casa d'aquesta app."; };
  caixa.querySelector('#cbNew').onclick = () => entra(X.aleatori(32)); surt();
}
desa(clau); window.__casa = clau;
try { navigator.storage?.persist?.(); } catch (_) {}

const CODES = { 'permission-denied': 'invalid_argument', unavailable: 'unavailable', 'resource-exhausted': 'resource_exhausted' };
const err = e => ({ code: CODES[e && e.code] || 'other', message: String((e && e.message) || e) });
const report = e => window.__dbError && window.__dbError(err(e));

try {
  const K = await X.casa(clau), app = initializeApp(firebaseConfig, 'despeses-casa');
  let fs; try { fs = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) }); } catch (_) { fs = getFirestore(app); }
  const base = a => `cases/${a}/app`, noms = new Map(), nom = async p => { if (!noms.has(p)) noms.set(p, await K.nom(p)); return noms.get(p); };
  const oients = new Map(), pend = new Map(), oberts = new Map(); let ultim = null, cua = Promise.resolve();

  const emet = k => { if (!ultim) return; const m = new Map((ultim.d.get(k) || []).map(x => [x.id, x]));
    for (const [p, v] of pend) { const [c, id] = [p.slice(0, p.indexOf('/')), p.slice(p.indexOf('/') + 1)]; if (c !== k) continue; v ? m.set(id, { ...v, id }) : m.delete(id); }
    oients.get(k)?.({ docs: [...m.values()].map(({ id, ...r }) => ({ id, data: () => r })), metadata: ultim.m }); };
  onSnapshot(collection(fs, base(K.adreca)), { includeMetadataChanges: true }, s => { cua = cua.then(async () => {
    const d = new Map(); let mal = 0;
    for (const x of s.docs) { const c = x.data().c;
      try { let o = oberts.get(x.id); if (!o || o.c !== c) { o = { c, v: await K.obre(x.id, c) }; oberts.set(x.id, o); }
        const { k, id, d: v } = o.v; if (!d.has(k)) d.set(k, []); d.get(k).push({ ...v, id }); } catch (_) { mal++; } }
    ultim = { d, m: { fromCache: s.metadata.fromCache } }; window.__illegibles?.(mal); for (const k of oients.keys()) emet(k);
  }); }, e => { report(e); window.__sense?.(); });

  window.__setDb({
    xifra: X,
    doc: p => { const i = p.indexOf('/'), k = p.slice(0, i), id = p.slice(i + 1);
      const fes = async (v, f) => { pend.set(p, v); try { const n = await nom(p); await f(doc(fs, base(K.adreca), n), n); } finally { if (pend.get(p) === v) pend.delete(p); } };
      // L'escriptura queda guardada (xifrada) al mòbil i s'envia quan hi ha connexió.
      return { set: v => fes(v, async (r, n) => { const c = await K.tanca(n, { k, id, d: v }); setDoc(r, { c }).catch(report); }),
        delete: () => fes(null, async r => { deleteDoc(r).catch(report); }) }; },
    collection: k => ({ onSnapshot: n => { oients.set(k, n); cua = cua.then(() => emet(k)); } }),
    bustia: (adr, n) => onSnapshot(collection(fs, base(adr)), s => n(s.docs.map(x => ({ id: x.id, ...x.data(), treu: () => deleteDoc(x.ref).catch(report) }))), report)
  });
} catch (e) { console.warn('No s\'ha pogut obrir la base de dades', e); window.__setDb(null); }
