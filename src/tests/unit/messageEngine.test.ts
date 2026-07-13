import { describe, expect, it } from "vitest";
import { interpolate, selectMessage } from "../../messages/messageEngine";

describe("message engine", () => {
  it("substitutes placeholders", () =>
    expect(interpolate("Sei tornata, {{productName}}.", { productName: "lampada" })).toBe("Sei tornata, lampada."));

  it("keeps placeholders that have no value as a dash", () =>
    expect(interpolate("Ciao {{productName}}", {})).toBe("Ciao —"));

  it("respects cooldown and chooses another eligible message", () => {
    const selected = selectMessage("product_view", 2, { "view-1": Date.now() }, Date.now(), () => 0);
    expect(selected).toBeDefined();
    expect(selected?.id).not.toBe("view-1");
  });
});
