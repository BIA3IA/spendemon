import { describe, expect, it } from "vitest";
import { interpolate, selectMessage } from "../../messages/messageEngine";
import { DEFAULT_SETTINGS } from "../../shared/types";

describe("message engine", () => {
  it("substitutes placeholders", () =>
    expect(interpolate("Sei tornata, {{productName}}.", { productName: "lampada" })).toBe(
      "Sei tornata, lampada.",
    ));

  it("uses a readable fallback for placeholders with no value", () =>
    expect(interpolate("Hello {{productName}}", {})).toBe("Hello that item"));

  it("respects cooldown and chooses another eligible message", () => {
    const selected = selectMessage(
      "product_view",
      2,
      { "view-1": Date.now() },
      Date.now(),
      () => 0,
    );
    expect(selected).toBeDefined();
    expect(selected?.id).not.toBe("view-1");
  });

  it("uses English by default and supports the optional Italian catalogue", () => {
    expect(DEFAULT_SETTINGS.language).toBe("en");
    expect(selectMessage("product_view", 1, {}, 0, () => 0)?.text).toBe("I saw you.");
    expect(selectMessage("product_view", 1, {}, 0, () => 0, "it")?.text).toBe("Ti ho vista.");
  });
});
