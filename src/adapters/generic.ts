import { normalizeUrl } from "../shared/url";
import type { ProductInfo, SiteAdapter, TriggerType } from "../shared/types";

const BUTTON_TEXT: Record<"add" | "checkout" | "payment", RegExp> = {
  add: /aggiungi\s+(al\s+carrello|alla\s+borsa)|add\s+to\s+(cart|bag|basket)|buy\s+now|compra\s+ora|acquista\s+ora|metti\s+nel\s+carrello/i,
  checkout:
    /checkout|procedi\s+(al\s+checkout|all['’]?ordine|al\s+pagamento)|proceed\s+to\s+checkout|vai\s+al\s+carrello|passa\s+alla\s+cassa|go\s+to\s+cart/i,
  payment:
    /paga\s+ora|conferma\s+(l['’]?)?ordine|completa\s+(l['’]?)?ordine|pay\s+now|place\s+(your\s+)?order|confirm\s+(purchase|order)|acquista\s+e\s+paga|effettua\s+il\s+pagamento/i,
};

/** The text we can read off a clickable element, across common labelling patterns. */
export function accessibleText(element: Element): string {
  return [
    element.textContent,
    element.getAttribute("aria-label"),
    element.getAttribute("title"),
    element.getAttribute("value"),
    element.getAttribute("data-testid"),
    element.getAttribute("name"),
  ]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}

/**
 * Classify a single clicked element as a purchase intent. This is O(1) per click
 * There are no DOM scans, so it stays light on any site.
 */
export function classifyButton(element: Element): TriggerType | undefined {
  const text = accessibleText(element);
  if (!text) return undefined;
  if (BUTTON_TEXT.payment.test(text)) return "payment";
  if (BUTTON_TEXT.checkout.test(text)) return "checkout";
  if (BUTTON_TEXT.add.test(text)) return "add_to_cart";
  return undefined;
}

const NAME_SELECTORS = [
  '[itemprop="name"]',
  "[data-product-name]",
  '[data-testid*="product-name" i]',
  '[class*="product-name" i]',
  '[class*="product-title" i]',
];

function productName(): string | undefined {
  for (const selector of NAME_SELECTORS) {
    for (const element of document.querySelectorAll<HTMLElement>(selector)) {
      const value = element.innerText?.trim() || element.textContent?.trim();
      if (value && value.length > 2 && value.length < 180) return value;
    }
  }
  const heading = document.querySelector("h1")?.textContent?.trim();
  return heading && !/^(cart|bag|basket|carrello)$/i.test(heading) ? heading : undefined;
}

export const genericAdapter: SiteAdapter = {
  id: "generic",
  domains: [],
  isProductPage: () =>
    Boolean(
      document.querySelector(
        '[itemtype*="Product"], [itemprop="price"], meta[property="og:type"][content="product"]',
      ),
    ),
  getProductInfo: () => {
    const name =
      document.querySelector('meta[property="og:title"]')?.getAttribute("content") || productName();
    const imageUrl =
      document.querySelector('meta[property="og:image"]')?.getAttribute("content") || undefined;
    return {
      name: name?.slice(0, 180),
      imageUrl,
      domain: location.hostname,
      url: location.href,
      normalizedUrl: normalizeUrl(location.href),
    };
  },
};
