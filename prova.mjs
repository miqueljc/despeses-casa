import assert from 'node:assert/strict';
import * as X from './xifra.js';
const k = X.aleatori(32), A = await X.casa(k), B = await X.casa(k), Z = await X.casa(X.aleatori(32)), o = { p: 84.21, n: 'Gas è €' };
const id = await A.nom('rebuts/1'), c = await A.tanca(id, o);
assert.deepEqual(await B.obre(id, c), o); assert.equal(await B.nom('rebuts/1'), id); assert.equal(A.adreca, B.adreca);
assert.notEqual(A.adreca, k); assert.ok(A.adreca.length >= 20); assert.notEqual(c, await A.tanca(id, o));
await assert.rejects(Z.obre(id, c)); await assert.rejects(A.obre('un-altre', c)); // ni una altra clau ni canviar-ho de lloc
await assert.rejects(A.obre(id, (c[20] === 'A' ? c.slice(0, 20) + 'B' : c.slice(0, 20) + 'A') + c.slice(21)));
await assert.rejects(X.casa('curta'));
const b = await X.novaBustia(), m = await X.perBustia(X.codiBustia(b), 'x1', o);
assert.deepEqual(await X.deBustia(b.jwk, 'x1', m), o); await assert.rejects(X.deBustia((await X.novaBustia()).jwk, 'x1', m)); await assert.rejects(X.deBustia(b.jwk, 'x2', m));
assert.ok(!X.codiBustia(b).includes(JSON.parse(b.jwk).d));
console.log('Xifratge: tot correcte');
