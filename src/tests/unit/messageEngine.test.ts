import { describe, expect, it } from "vitest";
import { interpolate, selectMessage } from "../../messages/messageEngine";
import { DEFAULT_SETTINGS } from "../../shared/types";

describe("message engine", () => {
  it("substitutes placeholders", () =>
    expect(interpolate("Sei tornata, {{productName}}.", { productName: "lampada" })).toBe(
      "Sei tornata, lampada.",
    ));

  it("keeps placeholders that have no value as a dash", () =>
    expect(interpolate("Ciao {{productName}}", {})).toBe("Ciao —"));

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
