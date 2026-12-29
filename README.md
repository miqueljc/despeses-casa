# Despeses de casa

App web instal·lable per analitzar les despeses de casa: total mensual, rebuts de llum, gas i aigua, i subscripcions.
Mateix disseny i mateix projecte de Firebase que «Plats i compra» i «Tasques de casa».

**Aquest repositori és públic i només conté codi. No hi posis mai dades, enllaços de casa ni còpies de seguretat.**

## Posar-la en marxa

1. Settings → Pages → Deploy from a branch → `main` / root.
2. Obre l'adreça al mòbil, prem «Crea una casa nova» i afegeix-la a la pantalla d'inici.
3. Opcions → «Mostra l'enllaç i el codi QR», copia'l i guarda'l en un gestor de contrasenyes. És l'única clau: si es perd, les dades no es poden recuperar.

## Com es protegeixen les dades

- La clau de casa té 256 bits, es crea al mòbil i només viatja dins de l'enllaç (la part `#`, que no s'envia a cap servidor).
- Tot es xifra al mòbil amb AES-256-GCM abans de desar-se. A Firebase no es veuen imports, noms, dates ni tipus de dada: només text xifrat i quants elements hi ha.
- L'adreça de la casa a Firebase es deriva de la clau i no permet deduir-la.
- La còpia per treballar sense connexió també està xifrada. La clau queda desada al navegador, o sigui que cal tenir el mòbil bloquejat amb PIN o empremta.
- La biblioteca de Firebase està dins del repositori i una política de seguretat (CSP) impedeix carregar codi de fora o enviar dades a cap altre lloc.
- La bústia fa servir xifratge de clau pública: qui té el codi hi pot deixar factures, però no pot llegir res.

## Fitxers

`index.html` pantalla i estils · `app.js` l'app · `db.js` connexió amb Firebase · `xifra.js` xifratge · `sw.js` sense connexió · `bustia/envia.mjs` deixa factures a la bústia · `vendor/` Firebase 12.12.0 i qrcode-generator 1.4.4
Proves del xifratge: `node prova.mjs`
