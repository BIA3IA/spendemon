import { genericAdapter, matchingButtons } from "./generic";
import type { SiteAdapter } from "../shared/types";

export const aliexpressAdapter: SiteAdapter = {
  ...genericAdapter, id: "aliexpress", domains: ["aliexpress."],
  isProductPage: () => Boolean(document.querySelector('[data-pl="product-title"], h1')),
  findAddToCartButtons: () => [...document.querySelectorAll<HTMLElement>('[data-pl="add-to-cart"]'), ...matchingButtons("add")],
  findCheckoutButtons: () => matchingButtons("checkout"),
  findPaymentButtons: () => matchingButtons("payment")
};
