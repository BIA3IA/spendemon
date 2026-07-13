import { genericAdapter, matchingButtons } from "./generic";
import type { SiteAdapter } from "../shared/types";

export const zalandoAdapter: SiteAdapter = {
  ...genericAdapter, id: "zalando", domains: ["zalando."],
  isProductPage: () => Boolean(document.querySelector('[data-testid="add-to-cart-button"], [data-testid="pdp-product-title"]')),
  findAddToCartButtons: () => [...document.querySelectorAll<HTMLElement>('[data-testid="add-to-cart-button"]'), ...matchingButtons("add")],
  findCheckoutButtons: () => [...document.querySelectorAll<HTMLElement>('[data-testid*="checkout"]'), ...matchingButtons("checkout")],
  findPaymentButtons: () => matchingButtons("payment")
};
