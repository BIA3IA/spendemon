import { parsePrice } from "../shared/currency";
import { normalizeUrl } from "../shared/url";
import type { ProductInfo, SiteAdapter } from "../shared/types";

const TEXT: Record<"add" | "checkout" | "payment", RegExp> = {
  add: /aggiungi\s+(al\s+carrello|alla borsa)|add\s+to\s+(cart|bag)|buy\s+now|compra\s+ora/i,
  checkout: /checkout|procedi\s+(al\s+checkout|al\s+pagamento)|proceed\s+to\s+checkout|vai\s+al\s+carrello/i,
  payment: /paga\s+ora|conferma\s+ordine|completa\s+ordine|pay\s+now|place\s+order|confirm\s+purchase/i
};
const CLICKABLE = "button, a, input[type=submit], input[type=button], [role=button]";

export function accessibleText(element: Element): string { return [element.textContent, element.getAttribute("aria-label"), element.getAttribute("title"), element.getAttribute("value"), element.getAttribute("data-testid")].filter(Boolean).join(" ").replace(/\s+/g, " ").trim(); }
export function matchingButtons(kind: keyof typeof TEXT, root: ParentNode = document): HTMLElement[] { return [...root.querySelectorAll<HTMLElement>(CLICKABLE)].filter((element) => TEXT[kind].test(accessibleText(element))); }
function text(selectors: string[]): string | undefined { return selectors.map((selector) => document.querySelector(selector)?.textContent?.trim()).find(Boolean); }
function firstText(selectors: string[]): string | undefined { return selectors.map((selector) => [...document.querySelectorAll<HTMLElement>(selector)].map((element) => element.innerText?.trim() || element.textContent?.trim()).find((value) => value && value.length > 2 && value.length < 180)).find(Boolean); }
function moneyCandidates(): ReturnType<typeof parsePrice>[] {
  const selectors = '[itemprop="price"], [data-testid*="price" i], [data-testid*="total" i], [class*="price" i], [class*="amount" i], [class*="total" i], [id*="price" i], [id*="total" i]';
  const candidates = [...document.querySelectorAll<HTMLElement>(selectors), ...document.querySelectorAll<HTMLElement>("body *")].slice(0, 1800);
  return candidates.filter((element) => element.children.length === 0).map((element) => parsePrice(element.textContent || "")).filter((value): value is NonNullable<typeof value> => Boolean(value));
}
function isCart(): boolean { return /\/(cart|bag|basket|carrello)(\/|$)/i.test(location.pathname); }
function productName(): string | undefined {
  const name = firstText(['[itemprop="name"]', '[data-product-name]', '[data-testid*="product-name" i]', '[class*="product-name" i]', '[class*="product-title" i]', 'a[href*="/product/"]', 'a[href*="/shop/"]']);
  if (name) return name;
  const heading = text(["h1"]);
  return heading && !/^(cart|bag|basket|carrello)$/i.test(heading) ? heading : undefined;
}

export const genericAdapter: SiteAdapter = {
  id: "generic", domains: [],
  isProductPage: () => Boolean(document.querySelector('[itemtype*="Product"], [itemprop="price"], meta[property="og:type"][content="product"]')),
  getProductInfo: () => {
    const priceText = document.querySelector('[itemprop="price"]')?.getAttribute("content") || text(['[itemprop="price"]', '.price', '[data-testid*="price"]']);
    const cartPrice = isCart() ? moneyCandidates()[0] : undefined;
    const name = isCart() ? productName() : document.querySelector('meta[property="og:title"]')?.getAttribute("content") || productName();
    const imageUrl = document.querySelector('meta[property="og:image"]')?.getAttribute("content") || undefined;
    return { name: name?.slice(0, 180), price: cartPrice || (priceText ? parsePrice(priceText) || undefined : undefined), imageUrl, domain: location.hostname, url: location.href, normalizedUrl: normalizeUrl(location.href) };
  },
  getCartTotal: () => { const value = text(['[data-testid*="total"]', '[class*="total" i]', '[id*="total" i]']); return value ? parsePrice(value) : moneyCandidates().at(-1) || null; },
  findAddToCartButtons: () => matchingButtons("add"), findCheckoutButtons: () => matchingButtons("checkout"), findPaymentButtons: () => matchingButtons("payment")
};
