import { getAdapter } from "../adapters";
import { classifyButton } from "../adapters/generic";
import { delayFor, riskScore, severityForRisk } from "../shared/risk";
import { normalizeUrl } from "../shared/url";
import type { ExtensionSettings, Message, ProductInfo, TriggerType } from "../shared/types";
import { OverlayManager } from "./overlayManager";
import { webext } from "../shared/webext";

const sessionId = crypto.randomUUID(); const overlay = new OverlayManager(); const bypass = new WeakSet<HTMLElement>();
let settings: ExtensionSettings; let adapter = getAdapter(); let scanTimer = 0; let viewedUrl = "";
const send = <T>(message: Message): Promise<T> => webext.runtime.sendMessage(message) as Promise<T>;
webext.runtime.onMessage.addListener((message: { type?: string }) => {
  if (message?.type === "spendemon-ping") return Promise.resolve({ ready: Boolean(settings), domain: location.hostname });
});
const currentProduct = (): ProductInfo => adapter.getProductInfo() || { domain: location.hostname, url: location.href, normalizedUrl: normalizeUrl(location.href) };
function isSensitive(target: Element): boolean { return Boolean(target.closest('input[type="password"], input[autocomplete*="cc-"], iframe, [data-spendemon-root]')); }
function isLateNight(): boolean { const hour = new Date().getHours(); return settings.lateNightFromHour > settings.lateNightToHour ? hour >= settings.lateNightFromHour || hour < settings.lateNightToHour : hour >= settings.lateNightFromHour && hour < settings.lateNightToHour; }
function isCartPage(): boolean { return /\/(cart|bag|basket|carrello|checkout)(\/|$|\?)/i.test(location.pathname + location.search); }

async function record(trigger: TriggerType, action: "viewed" | "added_to_cart" | "checkout_started" | "payment_attempted" | "continued" | "deferred" | "avoided", product = currentProduct()): Promise<void> {
  await send({ type: "record-attempt", attempt: { domain: product.domain, url: product.url, productName: product.name, trigger, action, sessionId } });
}
async function message(trigger: TriggerType, product: ProductInfo): Promise<string> {
  const response = await send<{ text?: string } | null>({ type: "select-message", trigger, context: { productName: product.name, hour: new Date().getHours(), domain: product.domain } });
  return response?.text || "Spendemon si è voltato verso di te.";
}
function replay(element: HTMLElement): void { bypass.add(element); element.click(); window.setTimeout(() => bypass.delete(element), 0); }

async function intercept(event: MouseEvent): Promise<void> {
  if (!settings?.enabled || event.defaultPrevented) return;
  const target = event.target instanceof Element ? event.target.closest<HTMLElement>("button,a,input[type=submit],input[type=button],[role=button]") : null;
  if (!target || bypass.has(target) || isSensitive(target)) return;
  const trigger = classifyButton(target); if (!trigger) return;
  const product = currentProduct();
  if (trigger === "add_to_cart") { await record(trigger, "added_to_cart", product); if (settings.severity >= 1) overlay.showToast(await message(trigger, product)); return; }
  event.preventDefault(); event.stopImmediatePropagation();
  const state = await send<{ stats: { overrideCount: number }; wishlist: { normalizedUrl: string; visitCount: number }[] }>({ type: "get-state" });
  const deferred = state.wishlist.find((item) => item.normalizedUrl === product.normalizedUrl);
  const late = isLateNight();
  const score = riskScore({ trigger, visitCount: deferred ? deferred.visitCount + 1 : 1, overrideCountInSession: state.stats.overrideCount, isLateNight: late, isKnownImpulseSite: adapter.id !== "generic", isDeferredItem: Boolean(deferred) });
  const severity = severityForRisk(score, settings.severity); const delay = delayFor(settings.defaultDelaySeconds, severity >= 4 || late);
  overlay.show({ trigger, message: await message(trigger, product), product, settings, delay,
    onContinue: async () => { await record(trigger, "continued", product); replay(target); },
    onDefer: async () => { await send({ type: "defer", product, waitHours: severity >= 4 ? 24 : 48 }); await record(trigger, "deferred", product); overlay.showToast("L’oggetto è in quarantena. Il sigillo non scade subito."); },
    onCancel: async () => { await record(trigger, "avoided", product); overlay.showToast("Acquisto evitato. La stanza ha ripreso a respirare."); }
  });
}
async function scan(): Promise<void> {
  adapter = getAdapter();
  if (!settings.enabled || settings.excludedDomains.some((domain) => location.hostname.includes(domain))) return;
  const product = currentProduct();
  const cartPage = isCartPage();
  const scanKey = `${cartPage ? "cart" : "product"}:${product.normalizedUrl}`;
  if (!product.normalizedUrl || scanKey === viewedUrl) return;
  if (cartPage) {
    viewedUrl = scanKey;
    await record("cart_open", "viewed", product);
    if (settings.severity >= 1) overlay.showToast(await message("cart_open", product));
    return;
  }
  if (adapter.isProductPage()) {
    viewedUrl = scanKey;
    const visit = await send<{ deferred?: boolean }>({ type: "visit-product", normalizedUrl: product.normalizedUrl });
    await record(visit.deferred ? "repeat_visit" : "product_view", "viewed", product);
    if (settings.severity >= 1) overlay.showToast(await message(visit.deferred ? "repeat_visit" : "product_view", product));
  }
}
function scheduleScan(): void { window.clearTimeout(scanTimer); scanTimer = window.setTimeout(() => { void scan(); }, 500); }

void (async () => {
  const state = await send<{ settings: ExtensionSettings }>({ type: "get-state" }); settings = state.settings;
  await send({ type: "content-ready", domain: location.hostname });
  document.addEventListener("click", (event) => void intercept(event), true);
  // Observe only the body subtree, once it exists, to stay light on large SPAs.
  const observe = () => { if (document.body) new MutationObserver(scheduleScan).observe(document.body, { childList: true, subtree: true }); };
  if (document.body) observe(); else document.addEventListener("DOMContentLoaded", observe, { once: true });
  window.addEventListener("popstate", scheduleScan);
  await scan();
})().catch((error) => console.warn("[Spendemon] Content script non inizializzato", error));
