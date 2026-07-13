import { describe, expect, it } from "vitest";
import { classifyButton } from "../../adapters/generic";

const el = (text: string, attrs: Record<string, string> = {}) =>
  ({ textContent: text, getAttribute: (key: string) => attrs[key] ?? null } as unknown as Element);

describe("classifyButton", () => {
  it("recognises add-to-cart across languages and sites", () => {
    expect(classifyButton(el("Aggiungi al carrello"))).toBe("add_to_cart");
    expect(classifyButton(el("Add to cart"))).toBe("add_to_cart");
    expect(classifyButton(el("Compra ora"))).toBe("add_to_cart");
  });
  it("recognises checkout and payment intents", () => {
    expect(classifyButton(el("Procedi al checkout"))).toBe("checkout");
    expect(classifyButton(el("Passa alla cassa"))).toBe("checkout");
    expect(classifyButton(el("Paga ora"))).toBe("payment");
    expect(classifyButton(el("Place your order"))).toBe("payment");
  });
  it("prioritises payment over the weaker intents", () => {
    expect(classifyButton(el("Conferma ordine e paga"))).toBe("payment");
  });
  it("reads intent from aria-label when there is no text", () => {
    expect(classifyButton(el("", { "aria-label": "Aggiungi al carrello" }))).toBe("add_to_cart");
  });
  it("ignores ordinary links and buttons", () => {
    expect(classifyButton(el("Accedi"))).toBeUndefined();
    expect(classifyButton(el("Informazioni sulla spedizione"))).toBeUndefined();
    expect(classifyButton(el(""))).toBeUndefined();
  });
});
