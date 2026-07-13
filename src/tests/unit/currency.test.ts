import { describe, expect, it } from "vitest";
import { parsePrice } from "../../shared/currency";

describe("parsePrice", () => {
  it("parses Italian and English money formats", () => {
    expect(parsePrice("39,99 €")).toMatchObject({ amount: 39.99, currency: "EUR" });
    expect(parsePrice("$1,299.50")).toMatchObject({ amount: 1299.5, currency: "USD" });
    expect(parsePrice("1.299,50 EUR")).toMatchObject({ amount: 1299.5, currency: "EUR" });
  });
  it("rejects implausible values", () => expect(parsePrice("rating 4.8 su 5")).toBeNull());
});
