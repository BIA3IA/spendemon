import { normalizeUrl } from "../shared/url";
import type { ProductInfo, SiteAdapter, TriggerType } from "../shared/types";

const TEXT: Record<"add" | "checkout" | "payment", RegExp> = {
  add: /aggiungi\s+(al\s+carrello|alla\s+borsa)|add\s+to\s+(cart|bag|basket)|buy\s+now|compra\s+ora|acquista\s+ora|metti\s+nel\s+carrello/i,
  checkout: /checkout|procedi\s+(al\s+checkout|all['’]?ordine|al\s+pagamento)|proceed\s+to\s+checkout|vai\s+al\s+carrello|passa\s+alla\s+cassa|go\s+to\s+cart/i,
  payment: /paga\s+ora|conferma\s+(l['’]?)?ordine|completa\s+(l['’]?)?ordine|pay\s+now|place\s+(your\s+)?order|confirm\s+(purchase|order)|acquista\s+e\s+paga|effettua\s+il\s+pagamento/i
};

export function accessibleText(element: Element): string {
  return [element.textContent, element.getAttribute("aria-label"), element.getAttribute("title"), element.getAttribute("value"), element.getAttribute("data-testid"), element.getAttribute("name")]
    .filter(Boolean).join(" ").replace(/\s+/g, " ").trim().slice(0, 120);
}

// O(1) classification of a single clicked element — works on any site, no DOM scans.
export function classifyButton(element: Element): TriggerType | undefined {
  const text = accessibleText(element);
  if (!text) return undefined;
  if (TEXT.payment.test(text)) return "payment";
  if (TEXT.checkout.test(text)) return "checkout";
  if (TEXT.add.test(text)) return "add_to_cart";
  return undefined;
}

function firstText(selectors: string[]): string | undefined { return selectors.map((selector) => [...document.querySelectorAll<HTMLElement>(selector)].map((element) => element.innerText?.trim() || element.textContent?.trim()).find((value) => value && value.length > 2 && value.length < 180)).find(Boolean); }
function productName(): string | undefined {
  const name = firstText(['[itemprop="name"]', '[data-product-name]', '[data-testid*="product-name" i]', '[class*="product-name" i]', '[class*="product-title" i]']);
  if (name) return name;
  const heading = document.querySelector("h1")?.textContent?.trim();
  return heading && !/^(cart|bag|basket|carrello)$/i.test(heading) ? heading : undefined;
}

export const genericAdapter: SiteAdapter = {
  id: "generic", domains: [],
  isProductPage: () => Boolean(document.querySelector('[itemtype*="Product"], [itemprop="price"], meta[property="og:type"][content="product"]')),
  getProductInfo: () => {
    const name = document.querySelector('meta[property="og:title"]')?.getAttribute("content") || productName();
    const imageUrl = document.querySelector('meta[property="og:image"]')?.getAttribute("content") || undefined;
    return { name: name?.slice(0, 180), imageUrl, domain: location.hostname, url: location.href, normalizedUrl: normalizeUrl(location.href) };
  }
};
