import { genericAdapter } from "./generic";
import type { SiteAdapter } from "../shared/types";

export const zalandoAdapter: SiteAdapter = {
  ...genericAdapter,
  id: "zalando",
  domains: ["zalando."],
  isProductPage: () =>
    Boolean(
      document.querySelector(
        '[data-testid="add-to-cart-button"], [data-testid="pdp-product-title"]',
      ),
    ),
};
