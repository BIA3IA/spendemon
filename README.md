# Spendemon — Weird Shopping Guardian

Estensione Firefox, Chrome e Chromium **local-first** che aggiunge una pausa intenzionale prima di un acquisto online. Non parla mai di soldi, non legge campi di pagamento, non invia dati a nessun server e non può completare o annullare ordini: si limita a chiederti *«lo vorresti anche domani?»* e a farti aspettare qualche secondo.

## Cosa fa

- **Su qualsiasi e-commerce.** Riconosce i pulsanti di *aggiungi al carrello*, *checkout* e *pagamento* dal loro testo (italiano e inglese), senza bisogno di un adattatore per sito. Amazon, Zalando e AliExpress hanno solo un rilevamento del titolo prodotto più preciso.
- **Un momento di riflessione.** Al checkout compare Spendemon con una domanda secca **Sì / No** e un timer che sblocca il pulsante solo dopo qualche secondo (raddoppiati a tarda notte). Puoi *annullare*, *mettere in quarantena* o *continuare comunque*.
- **Zero riferimenti al denaro.** Nessun prezzo, budget o statistica di spesa: solo quante volte hai evitato, rinviato o proseguito.

## Avvio

```bash
npm install
npm run build       # build di produzione (minificata) → dist/, dist-chromium/ e artifacts/*.zip
npm run build:dev   # build con sourcemap, non minificata
```

- **Firefox:** apri `about:debugging#/runtime/this-firefox`, scegli **Carica componente aggiuntivo temporaneo** e seleziona [`dist/manifest.json`](dist/manifest.json).
- **Chrome / Chromium:** apri `chrome://extensions`, abilita la modalità sviluppatore, scegli **Carica estensione non pacchettizzata** e seleziona la cartella `dist-chromium/`.

I due manifest differiscono solo per lo `background` (Firefox usa `scripts`, Chrome `service_worker`). Per la pubblicazione trovi gli zip pronti in `artifacts/` (AMO richiede comunque la firma di Mozilla).

## Impostazioni

L’unica cosa regolabile è il **timer** della pausa. La personalità è fissa (weird), la modalità di intervento è sempre alta. Dal popup puoi mettere in pausa il guardiano o ignorare il sito corrente; dalle opzioni gestisci animazioni, accessibilità, siti ignorati e cancellazione dati.

## Permessi

`storage` conserva impostazioni, wishlist e statistiche esclusivamente nel profilo browser. `tabs` serve al popup per conoscere il sito aperto. L’accesso alle pagine HTTP/HTTPS serve a rilevare localmente i pulsanti di acquisto. Password, campi carta e iframe di pagamento sono sempre ignorati; nessun dato lascia il browser.

## Test

```bash
npm test
npm run typecheck
```

## Pubblicazione su Firefox (AMO)

```bash
npm run build       # genera dist/ e artifacts/spendemon-firefox-<versione>.zip
npm run lint:ext    # validazione ufficiale Mozilla (deve dare 0 errori)
```

1. Crea un account su [addons.mozilla.org](https://addons.mozilla.org/developers/) (Developer Hub).
2. **Invia** l’add-on caricando `artifacts/spendemon-firefox-<versione>.zip`. Scegli:
   - **Listed** — pubblicato nello store, visibile a tutti (revisione automatica + eventuale revisione umana);
   - **Unlisted** — solo firma, per distribuirlo da soli come `.xpi` (in alternativa: `npm run sign` con le API key AMO).
3. **Codice sorgente (obbligatorio):** poiché il pacchetto contiene JS minificato/bundlato, AMO chiede di allegare i sorgenti con istruzioni di build riproducibili. Fornisci questo repository e indica:

   > Ambiente: Node.js LTS. Build: `npm ci && npm run build`. L’output verificabile è la cartella `dist/` (identica al pacchetto caricato). Nessuna rete durante la build.

4. Firefox **firma** l’add-on: senza firma non è installabile in modo permanente.

Note per la revisione: i permessi ampi (`<all_urls>`) servono a rilevare i pulsanti di acquisto su qualunque e-commerce; l’estensione non raccoglie dati (`data_collection_permissions: none`) e non tocca password, campi carta o iframe di pagamento.

## Note tecniche

- Il content script è volutamente leggero: classifica il **singolo pulsante cliccato** (nessuna scansione del DOM ad ogni click) e osserva solo il `body` con un debounce.
- L’overlay vive in uno Shadow DOM chiuso, con focus-trap e rispetto di `prefers-reduced-motion`.
- Un override riproduce il click una sola volta. I flussi di pagamento interamente dentro iframe non vengono intercettati, per scelta di sicurezza.

Per aggiungere un rilevamento più preciso su un sito, crea un adapter in `src/adapters/` che implementi `SiteAdapter` (`isProductPage` / `getProductInfo`) e registralo in `src/adapters/index.ts`. La classificazione dei pulsanti resta comunque universale.
