// Xifratge de la casa. Tot es xifra al mòbil: a Firebase només hi arriba text il·legible.
// De la clau de l'enllaç se'n deriven tres claus independents; l'adreça a Firebase no revela la clau de xifratge.
const T = new TextEncoder(), D = new TextDecoder(), W = globalThis.crypto.subtle;
export const b64 = b => { let s = ''; for (const x of new Uint8Array(b)) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
export const deb64 = s => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export const aleatori = n => b64(globalThis.crypto.getRandomValues(new Uint8Array(n)));
export const okClau = k => typeof k === 'string' && /^[A-Za-z0-9_-]{43}$/.test(k);

const hk = (k, info) => W.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: T.encode('despeses-casa-v1'), info: T.encode(info) }, k, 256);
const aes = b => W.importKey('raw', b, 'AES-GCM', false, ['encrypt', 'decrypt']);
async function tanca(k, obj, aad) {
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const c = new Uint8Array(await W.encrypt({ name: 'AES-GCM', iv, additionalData: T.encode(aad) }, k, T.encode(JSON.stringify(obj))));
  const o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); return b64(o);
}
async function obre(k, s, aad) {
  const b = deb64(s);
  return JSON.parse(D.decode(await W.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12), additionalData: T.encode(aad) }, k, b.slice(12))));
}

export async function casa(clau) {
  if (!okClau(clau)) throw new Error('clau');
  const m = await W.importKey('raw', deb64(clau), 'HKDF', false, ['deriveBits']);
  const [a, x, h] = await Promise.all(['adreca', 'xifra', 'noms'].map(i => hk(m, i)));
  const kx = await aes(x), kh = await W.importKey('raw', h, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return {
    adreca: b64(a),
    nom: async p => b64(await W.sign('HMAC', kh, T.encode(p))),          // ni el tipus de dada es veu a Firebase
    tanca: (id, obj) => tanca(kx, obj, id), obre: (id, s) => obre(kx, s, id)
  };
}

/* Bústia: qui té el codi hi pot deixar factures, però no pot llegir res de la casa. */
const EC = { name: 'ECDH', namedCurve: 'P-256' };
const compartida = async (priv, pub) => aes(await hk(await W.importKey('raw', await W.deriveBits({ name: 'ECDH', public: pub }, priv, 256), 'HKDF', false, ['deriveBits']), 'bustia'));
const pubDe = s => W.importKey('raw', deb64(s), EC, false, []);
export async function novaBustia() {
  const k = await W.generateKey(EC, true, ['deriveBits']);
  return { adr: aleatori(32), pub: b64(await W.exportKey('raw', k.publicKey)), jwk: JSON.stringify(await W.exportKey('jwk', k.privateKey)) };
}
export const codiBustia = b => b.adr + '.' + b.pub;
export async function perBustia(codi, id, obj) {
  const [adr, pub] = String(codi).trim().split('.');
  if (!okClau(adr) || !pub) throw new Error('El codi de la bústia no és vàlid');
  const e = await W.generateKey(EC, true, ['deriveBits']);
  return { adr, e: b64(await W.exportKey('raw', e.publicKey)), c: await tanca(await compartida(e.privateKey, await pubDe(pub)), obj, id) };
}
export async function deBustia(jwk, id, d) {
  const p = await W.importKey('jwk', JSON.parse(jwk), EC, false, ['deriveBits']);
  return obre(await compartida(p, await pubDe(d.e)), d.c, id);
}
