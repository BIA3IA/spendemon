import { getAdapter } from "../adapters";
import { classifyButton } from "../adapters/generic";
import { getCopy } from "../shared/i18n";
import { delayFor, riskScore, severityForRisk } from "../shared/risk";
import { isWatching } from "../shared/settings";
import { normalizeUrl } from "../shared/url";
import {
  DEFAULT_SETTINGS,
  type AttemptAction,
  type ExtensionSettings,
  type Message,
  type ProductInfo,
  type TriggerType,
} from "../shared/types";
import { STATE_KEY } from "../storage/storageService";
import { OverlayManager } from "./overlayManager";
import { webext } from "../shared/webext";

const SCAN_DEBOUNCE_MS = 500;
const CLICKABLE = "button,a,input[type=submit],input[type=button],[role=button]";

const sessionId = crypto.randomUUID();
const overlay = new OverlayManager();
const bypass = new WeakSet<HTMLElement>(); // elements whose next click we let through
let settings: ExtensionSettings;
let adapter = getAdapter();
let scanTimer = 0;
let viewedKey = ""; // dedupes repeated scans of the same page state

const send = <T>(message: Message): Promise<T> => webext.runtime.sendMessage(message) as Promise<T>;

// Let the popup detect whether the guardian is live on this page.
webext.runtime.onMessage.addListener((message: { type?: string }) => {
  if (message?.type === "spendemon-ping") {
    return Promise.resolve({ ready: Boolean(settings), domain: location.hostname });
  }
});

// Pausing or ignoring the site from the popup applies to tabs that are already open.
webext.storage.onChanged.addListener((changes) => {
  const change = changes[STATE_KEY];
  if (change) settings = { ...DEFAULT_SETTINGS, ...change.newValue?.settings };
});

const currentProduct = (): ProductInfo =>
  adapter.getProductInfo() || {
    domain: location.hostname,
    url: location.href,
    normalizedUrl: normalizeUrl(location.href),
  };

function isSensitive(target: Element): boolean {
  return Boolean(
    target.closest(
      'input[type="password"], input[autocomplete*="cc-"], iframe, [data-spendemon-root]',
    ),
  );
}

function isLateNight(): boolean {
  const hour = new Date().getHours();
  const { lateNightFromHour: from, lateNightToHour: to } = settings;
  return from > to ? hour >= from || hour < to : hour >= from && hour < to;
}

function isCartPage(): boolean {
  return /\/(cart|bag|basket|carrello|checkout)(\/|$|\?)/i.test(
    location.pathname + location.search,
  );
}

function record(
  trigger: TriggerType,
  action: AttemptAction,
  product = currentProduct(),
): Promise<unknown> {
  return send({
    type: "record-attempt",
    attempt: {
      domain: product.domain,
      url: product.url,
      productName: product.name,
      trigger,
      action,
      sessionId,
    },
  });
}

async function messageFor(trigger: TriggerType, product: ProductInfo): Promise<string> {
  const response = await send<{ text?: string } | null>({
    type: "select-message",
    trigger,
    context: { productName: product.name, hour: new Date().getHours(), domain: product.domain },
  });
  return response?.text || getCopy(settings.language).content.fallbackMessage;
}

// Re-fire a click we previously blocked, once.
function replay(element: HTMLElement): void {
  bypass.add(element);
  element.click();
  window.setTimeout(() => bypass.delete(element), 0);
}

async function intercept(event: MouseEvent): Promise<void> {
  if (!settings || !isWatching(settings, location.hostname) || event.defaultPrevented) return;
  const target =
    event.target instanceof Element ? event.target.closest<HTMLElement>(CLICKABLE) : null;
  if (!target || bypass.has(target) || isSensitive(target)) return;

  const trigger = classifyButton(target);
  if (!trigger) return;
  const product = currentProduct();

  // Adding to cart is only a gentle nudge, so it never blocks the click.
  if (trigger === "add_to_cart") {
    await record(trigger, "added_to_cart", product);
    if (settings.severity >= 1) overlay.showToast(await messageFor(trigger, product));
    return;
  }

  event.preventDefault();
  event.stopImmediatePropagation();

  const state = await send<{
    stats: { overrideCount: number };
    wishlist: { normalizedUrl: string; visitCount: number }[];
  }>({ type: "get-state" });
  const deferred = state.wishlist.find((item) => item.normalizedUrl === product.normalizedUrl);
  const late = isLateNight();
  const score = riskScore({
    trigger,
    visitCount: deferred ? deferred.visitCount + 1 : 1,
    overrideCountInSession: state.stats.overrideCount,
    isLateNight: late,
    isKnownImpulseSite: adapter.id !== "generic",
    isDeferredItem: Boolean(deferred),
  });
  const severity = severityForRisk(score, settings.severity);
  const delay = delayFor(settings.defaultDelaySeconds, severity >= 4 || late);

  overlay.show({
    message: await messageFor(trigger, product),
    settings,
    delay,
    onContinue: async () => {
      await record(trigger, "continued", product);
      replay(target);
    },
    onDefer: async () => {
      await send({ type: "defer", product, waitHours: severity >= 4 ? 24 : 48 });
      await record(trigger, "deferred", product);
      overlay.showToast(getCopy(settings.language).content.deferredToast);
    },
    onCancel: async () => {
      await record(trigger, "avoided", product);
      overlay.showToast(getCopy(settings.language).content.avoidedToast);
    },
  });
}

async function scan(): Promise<void> {
  adapter = getAdapter();
  if (!isWatching(settings, location.hostname)) return;

  const product = currentProduct();
  const cartPage = isCartPage();
  const key = `${cartPage ? "cart" : "product"}:${product.normalizedUrl}`;
  if (!product.normalizedUrl || key === viewedKey) return;

  if (cartPage) {
    viewedKey = key;
    await record("cart_open", "viewed", product);
    if (settings.severity >= 1) overlay.showToast(await messageFor("cart_open", product));
    return;
  }

  if (adapter.isProductPage()) {
    viewedKey = key;
    const visit = await send<{ deferred?: boolean }>({
      type: "visit-product",
      normalizedUrl: product.normalizedUrl,
    });
    const trigger: TriggerType = visit.deferred ? "repeat_visit" : "product_view";
    await record(trigger, "viewed", product);
    if (settings.severity >= 1) overlay.showToast(await messageFor(trigger, product));
  }
}

function scheduleScan(): void {
  window.clearTimeout(scanTimer);
  scanTimer = window.setTimeout(() => void scan(), SCAN_DEBOUNCE_MS);
}

async function init(): Promise<void> {
  const state = await send<{ settings: ExtensionSettings }>({ type: "get-state" });
  settings = state.settings;
  document.addEventListener("click", (event) => void intercept(event), true);

  // Observe only the body subtree, once it exists, to stay light on large SPAs.
  const observe = () => {
    if (document.body)
      new MutationObserver(scheduleScan).observe(document.body, { childList: true, subtree: true });
  };
  if (document.body) observe();
  else document.addEventListener("DOMContentLoaded", observe, { once: true });

  window.addEventListener("popstate", scheduleScan);
  await scan();
}

void init().catch((error) => {
  console.warn("[Spendemon] Content script failed to initialize", error);
});
