'use strict';
{
  const q = new URLSearchParams(location.search), $ = i => document.getElementById(i), codi = q.get('code');
  if (location.search) history.replaceState(null, '', location.pathname);
  if (codi) { $('t').textContent = 'Revolut autoritzat'; $('m').textContent = 'Copia aquest codi:'; $('k').value = codi; $('c').hidden = false; }
  else if (q.get('error')) { $('t').textContent = 'No s\'ha autoritzat'; $('m').textContent = 'Revolut o Enable Banking han respost: ' + [q.get('error'), q.get('error_description')].filter((x, i, l) => x && l.indexOf(x) === i).join(' · ').slice(0, 400); }
  $('b').onclick = async () => { $('k').focus(); $('k').select(); let ok = false; try { await navigator.clipboard.writeText($('k').value); ok = true; } catch (_) { try { ok = document.execCommand('copy'); } catch (_) {} } $('b').textContent = ok ? 'Copiat' : 'Mantén premut el codi per copiar-lo'; };
}
