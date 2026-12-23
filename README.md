# Spendemon

A small demon that lives in your browser and gets between you and the checkout button. It asks one thing: would you still want this tomorrow?

![Clicking "Proceed to checkout" on a made-up mug shop opens the Spendemon dialog, which asks for a yes or no while a countdown keeps "Continue anyway" locked](docs/screenshots/overlay.webp)

It runs on Firefox, Chrome and Chromium, and you can [get it from Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/spendemon/).

## What it does to your shopping

When you click something that looks like checkout or payment, the click is held and a dialog opens. "Continue anyway" stays locked until you answer Yes and the timer runs out (30 seconds unless you change it, doubled late at night or when a purchase looks especially impulsive). Answer No and the button goes away. You can also cancel, or put the thing in quarantine, for 48 hours, or 24 when the risk score is at its highest. If you do continue, your original click is replayed once.

"Add to cart" and "Buy now" are left alone. The demon just takes note and leaves a small remark in passing.

It reads button labels in Italian and English, so it isn't tied to a list of shops. Amazon, Zalando and AliExpress get better product-title detection.

## The paper trail

The popup counts what you avoided, deferred and pushed through anyway. There are no prices or totals anywhere: Spendemon has no idea how much you spend and doesn't want to.

<img src="docs/screenshots/popup.webp" width="366" alt="Spendemon popup with counters for avoided, quarantined, deferred and overridden purchases, and a button to pause the guardian">

The archive is where quarantined things wait, with a 14-day chart and the history of your decisions. The items below are invented, although I'd consider the dragon hat.

![Spendemon archive with three items in quarantine, among them a hat for a very small dragon, followed by the recent history](docs/screenshots/dashboard.webp)

## Privacy and permissions

Everything stays in the browser profile (`storage.local`). No telemetry, no analytics, no requests to any service. It doesn't read password fields, card fields or payment iframes, and it can't submit, cancel or change an order. Payment flows embedded in iframes are left untouched.

| Permission             | Why                                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------- |
| `storage`              | Settings, quarantined items, message history and decision counts                      |
| `tabs`                 | The popup checks the active tab to see whether the content script is available there  |
| HTTP/HTTPS host access | The content script has to see the page's buttons to know which one is about to buy it |

## Run it from source

You need a current Node.js LTS and npm.

```bash
npm ci
npm run build
```

This creates `dist/` for Firefox, `dist-chromium/` for Chrome and Chromium, and versioned ZIP files in `artifacts/`.

In Firefox, open `about:debugging#/runtime/this-firefox`, choose "Load Temporary Add-on" and pick `dist/manifest.json`. In Chrome or Chromium, open `chrome://extensions`, turn on Developer mode, choose "Load unpacked" and pick `dist-chromium/`.

<details>
<summary>Working on it</summary>

```bash
npm run build:dev     # development build with sourcemaps
npm run format        # format everything with Prettier
npm run format:check
npm run typecheck
npm test              # Vitest
```

The content script (`src/content/`) classifies clicks and draws the dialog inside a closed Shadow DOM, so the shop's CSS can't touch it. It traps keyboard focus while open and respects `prefers-reduced-motion`. The background worker (`src/background/`) keeps state in local storage, and the popup, settings and archive in `src/ui/` read the same state.

To give a shop better product detection, add a `SiteAdapter` in `src/adapters/` and register it in `src/adapters/index.ts`. Purchase buttons are still recognised without one.

</details>

<details>
<summary>Publishing on Firefox Add-ons</summary>

```bash
npm run build
npm run lint:ext
```

`lint:ext` and `sign` call `web-ext`, which isn't a dev dependency, so install it first (`npm install -g web-ext`).

Upload `artifacts/spendemon-firefox-<version>.zip` through the [Firefox Developer Hub](https://addons.mozilla.org/developers/). Reviewers get the source and rebuild it with `npm ci` and `npm run build`.

The build script writes a manifest for each target: Firefox uses `background.scripts`, Chrome and Chromium use `background.service_worker`.

</details>
