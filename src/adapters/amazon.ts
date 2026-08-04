import { normalizeUrl } from "../shared/url";
import { genericAdapter } from "./generic";
import type { SiteAdapter } from "../shared/types";

export const amazonAdapter: SiteAdapter = {
  ...genericAdapter,
  id: "amazon",
  domains: ["amazon."],
  isProductPage: () => Boolean(document.querySelector("#productTitle, #add-to-cart-button")),
  getProductInfo: () => ({
    name: document.querySelector("#productTitle")?.textContent?.trim(),
    imageUrl: document.querySelector<HTMLImageElement>("#landingImage")?.src,
    domain: location.hostname,
    url: location.href,
    normalizedUrl: normalizeUrl(location.href),
  }),
};
