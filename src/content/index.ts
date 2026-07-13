import { getAdapter } from "../adapters";
import { formatMoney } from "../shared/currency";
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
const buttonKind = (node: HTMLElement): TriggerType | undefined => adapter.findPaymentButtons().includes(node) ? "payment" : adapter.findCheckoutButtons().includes(node) ? "checkout" : adapter.findAddToCartButtons().includes(node) ? "add_to_cart" : undefined;
const currentProduct = (): ProductInfo => adapter.getProductInfo() || { domain: location.hostname, url: location.href, normalizedUrl: normalizeUrl(location.href) };
function isSensitive(target: Element): boolean { return Boolean(target.closest('input[type="password"], input[autocomplete*="cc-"], iframe, [data-spendemon-root]')); }

async function record(trigger: TriggerType, action: "viewed" | "added_to_cart" | "checkout_started" | "payment_attempted" | "continued" | "deferred" | "avoided", reason?: string, product = currentProduct()): Promise<void> {
  await send({ type: "record-attempt", attempt: { domain: product.domain, url: product.url, productName: product.name, price: product.price?.amount, currency: product.price?.currency, trigger, action, reason, sessionId } });
}
async function message(trigger: TriggerType, product: ProductInfo): Promise<string> { const cartTotal = adapter.getCartTotal(); const response = await send<{ text?: string } | null>({ type: "select-message", trigger, context: { productName: product.name, price: formatMoney(product.price?.amount, product.price?.currency), cartTotal: formatMoney(cartTotal?.amount, cartTotal?.currency), hour: new Date().getHours(), domain: product.domain } }); return response?.text || "Spendemon si è voltato verso di te."; }
function replay(element: HTMLElement): void { bypass.add(element); element.click(); window.setTimeout(() => bypass.delete(element), 0); }

async function intercept(event: MouseEvent): Promise<void> {
  if (!settings?.enabled || event.defaultPrevented) return;
  const target = event.target instanceof Element ? event.target.closest<HTMLElement>("button,a,input[type=submit],input[type=button],[role=button]") : null;
  if (!target || bypass.has(target) || isSensitive(target)) return;
  const trigger = buttonKind(target); if (!trigger) return;
  const product = currentProduct();
  if (trigger === "add_to_cart") { await record(trigger, "added_to_cart", undefined, product); if (settings.severity >= 1) overlay.showToast(await message(trigger, product)); return; }
  if (settings.severity < 2) { await record(trigger, trigger === "payment" ? "payment_attempted" : "checkout_started", undefined, product); return; }
  event.preventDefault(); event.stopImmediatePropagation();
  const state = await send<{ attempts: { action: string }[]; stats: { overrideCount: number }; wishlist: { normalizedUrl: string }[] }>({ type: "get-state" });
  const hour = new Date().getHours(); const late = settings.lateNightFromHour > settings.lateNightToHour ? hour >= settings.lateNightFromHour || hour < settings.lateNightToHour : hour >= settings.lateNightFromHour && hour < settings.lateNightToHour;
  const score = riskScore({ trigger, price: product.price?.amount, visitCount: 1, overrideCountInSession: state.stats.overrideCount, isLateNight: late, isDiscounted: Boolean(product.isDiscounted), isKnownImpulseSite: false, isDeferredItem: state.wishlist.some((item) => item.normalizedUrl === product.normalizedUrl) }, settings.expensiveThreshold);
  const severity = severityForRisk(score, settings.severity); const delay = delayFor(product.price?.amount, settings.defaultDelaySeconds, severity >= 4 || late);
  overlay.show({ trigger, message: await message(trigger, product), product, settings, delay,
    onContinue: async (reason) => { await record(trigger, "continued", reason, product); replay(target); },
    onDefer: async (reason) => { await send({ type: "defer", product, waitHours: product.price && product.price.amount >= settings.expensiveThreshold ? 24 : 48, reason }); await record(trigger, "deferred", reason, product); overlay.showToast("L’oggetto è in quarantena. Il sigillo non scade subito."); },
    onCancel: async () => { await record(trigger, "avoided", undefined, product); overlay.showToast("Acquisto evitato. Il saldo ha ripreso a respirare."); }
  });
}
async function scan(): Promise<void> {
  adapter = getAdapter();
  if (!settings.enabled || settings.excludedDomains.some((domain) => location.hostname.includes(domain))) return;
  const product = currentProduct();
  const cartPage = /\/(cart|bag|basket|carrello)(\/|$)/i.test(location.pathname) || adapter.findCheckoutButtons().length > 0;
  const scanKey = `${cartPage ? "cart" : "product"}:${product.normalizedUrl}`;
  if (!product.normalizedUrl || scanKey === viewedUrl) return;
  if (cartPage) {
    viewedUrl = scanKey;
    await record("cart_open", "viewed", undefined, product);
    if (settings.severity >= 1) overlay.showToast(await message("cart_open", product));
    return;
  }
  if (adapter.isProductPage()) {
    viewedUrl = scanKey;
    const visit = await send<{ deferred?: boolean }>({ type: "visit-product", normalizedUrl: product.normalizedUrl });
    await record(visit.deferred ? "repeat_visit" : "product_view", "viewed", undefined, product);
    if (settings.severity >= 1) overlay.showToast(await message(visit.deferred ? "repeat_visit" : "product_view", product));
  }
}
function scheduleScan(): void { window.clearTimeout(scanTimer); scanTimer = window.setTimeout(() => { void scan(); }, 350); }

void (async () => { const state = await send<{ settings: ExtensionSettings }>({ type: "get-state" }); settings = state.settings; await send({ type: "content-ready", domain: location.hostname }); document.addEventListener("click", (event) => void intercept(event), true); new MutationObserver(scheduleScan).observe(document.documentElement, { childList: true, subtree: true }); window.addEventListener("popstate", scheduleScan); await scan(); })().catch((error) => console.warn("[Spendemon] Content script non inizializzato", error));
