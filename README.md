# Spendemon — Weird Shopping Guardian

Estensione Firefox, Chrome e Chromium local-first che aggiunge una pausa intenzionale prima di un acquisto online. Non legge campi di pagamento, non invia dati a server e non può completare o annullare ordini.

## Avvio

```bash
npm install
npm run build
```

In Firefox: apri `about:debugging#/runtime/this-firefox`, scegli **Carica componente aggiuntivo temporaneo** e seleziona [`dist/manifest.json`](dist/manifest.json). Per un’installazione permanente o la pubblicazione su AMO, il pacchetto deve essere firmato da Mozilla.

In Chrome: apri `chrome://extensions`, abilita la modalità sviluppatore, scegli **Carica estensione non pacchettizzata** e seleziona `dist/`.

## Permessi

`storage` conserva impostazioni, wishlist e statistiche esclusivamente nel profilo browser. `tabs` serve al popup per conoscere il sito aperto. L’estensione richiede accesso alle pagine HTTP/HTTPS per rilevare localmente pulsanti di acquisto su qualunque e-commerce. Non legge password, campi carta, iframe di pagamento o contenuti dei form e non invia dati a server esterni.

## Test

```bash
npm test
npm run typecheck
```

## Limiti noti

I selettori dei marketplace sono volutamente difensivi e possono richiedere aggiornamenti quando i siti cambiano. Un override riproduce il click una sola volta, ma i siti con flussi di pagamento completamente dentro iframe non vengono intercettati: i campi di pagamento sono sempre ignorati.

Per aggiungere un sito, crea un adapter in `src/adapters/` che implementi `SiteAdapter`, quindi registralo in `src/adapters/index.ts` e aggiungi il suo dominio a manifest e impostazioni host.
