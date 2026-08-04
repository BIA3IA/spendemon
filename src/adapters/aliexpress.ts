import { genericAdapter } from "./generic";
import type { SiteAdapter } from "../shared/types";

export const aliexpressAdapter: SiteAdapter = {
  ...genericAdapter,
  id: "aliexpress",
  domains: ["aliexpress."],
  isProductPage: () => Boolean(document.querySelector('[data-pl="product-title"]')),
};
