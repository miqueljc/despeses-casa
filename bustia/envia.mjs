// Deixa factures o pagaments a la bústia de la casa, xifrats. Amb el codi de la bústia no es pot llegir res.
// Ús: BUSTIA='<codi>' node bustia/envia.mjs fitxer.json   ·   fitxer: [{ "k": "factures|rebuts|banc", "id": "…", "d": { … } }]
// Els registres poden ser públics: aquí no s'escriu mai cap dada ni cap clau.
import { readFileSync } from 'node:fs';
import { firebaseConfig as F } from '../firebase-config.js';
import { perBustia, b64 } from '../xifra.js';
const L = JSON.parse(readFileSync(process.argv[2], 'utf8')); let mal = 0;
for (const x of L) {
  const id = b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(process.env.BUSTIA + x.k + '/' + x.id))), m = await perBustia(process.env.BUSTIA, id, x);
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${F.projectId}/databases/(default)/documents/cases/${m.adr}/app/${id}?key=${F.apiKey}`, {
    method: 'PATCH', headers: { 'content-type': 'application/json', referer: 'https://miqueljc.github.io/' }, body: JSON.stringify({ fields: { e: { stringValue: m.e }, c: { stringValue: m.c } } }) });
  if (!r.ok) { mal++; console.log('Error', r.status); }
}
console.log(`${L.length - mal} de ${L.length} enviats`); process.exitCode = mal ? 1 : 0;
