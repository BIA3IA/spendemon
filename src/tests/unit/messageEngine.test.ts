import { describe, expect, it, vi } from "vitest";
import { interpolate, selectMessage } from "../../messages/messageEngine";

describe("message engine", () => {
  it("substitutes placeholders", () => expect(interpolate("Sei tornata, {{productName}}.", { productName: "lampada" })).toBe("Sei tornata, lampada."));
  it("respects cooldown and chooses an eligible message", () => {
    vi.spyOn(Math, "random").mockReturnValue(0); const selected = selectMessage("product_view", 2, {}, { "view-1": Date.now() });
    expect(selected?.id).not.toBe("view-1"); vi.restoreAllMocks();
  });
});
