import { parsePrice } from "../shared/currency";
import { normalizeUrl } from "../shared/url";
import { genericAdapter } from "./generic";
import type { SiteAdapter } from "../shared/types";

export const amazonAdapter: SiteAdapter = {
  ...genericAdapter, id: "amazon", domains: ["amazon."],
  isProductPage: () => Boolean(document.querySelector("#productTitle, #add-to-cart-button")),
  getProductInfo: () => ({
    name: document.querySelector("#productTitle")?.textContent?.trim(),
    price: parsePrice(document.querySelector(".a-price .a-offscreen")?.textContent || "") || undefined,
    imageUrl: document.querySelector<HTMLImageElement>("#landingImage")?.src,
    domain: location.hostname, url: location.href, normalizedUrl: normalizeUrl(location.href),
    isDiscounted: Boolean(document.querySelector(".basisPrice, .a-text-price"))
  }),
  getCartTotal: () => parsePrice(document.querySelector("#sc-subtotal-amount-buybox .a-size-medium, #sc-subtotal-amount-activecart .a-size-medium")?.textContent || ""),
  findAddToCartButtons: () => [...document.querySelectorAll<HTMLElement>("#add-to-cart-button, #add-to-cart-button-ubb")],
  findCheckoutButtons: () => [...document.querySelectorAll<HTMLElement>("input[name=proceedToRetailCheckout], #sc-buy-box-ptc-button input")],
  findPaymentButtons: () => [...document.querySelectorAll<HTMLElement>("input[name=placeYourOrder1], input[name=placeYourOrder1] + span")]
};
