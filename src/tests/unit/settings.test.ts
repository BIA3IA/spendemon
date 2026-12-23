import { describe, expect, it } from "vitest";
import { isWatching } from "../../shared/settings";
import { DEFAULT_SETTINGS } from "../../shared/types";

describe("isWatching", () => {
  it("watches every site by default", () => {
    expect(isWatching(DEFAULT_SETTINGS, "shop.example")).toBe(true);
  });

  it("leaves excluded domains and their subdomains alone", () => {
    const settings = { ...DEFAULT_SETTINGS, excludedDomains: ["shop.example"] };
    expect(isWatching(settings, "shop.example")).toBe(false);
    expect(isWatching(settings, "www.shop.example")).toBe(false);
    expect(isWatching(settings, "other.example")).toBe(true);
  });

  it("keeps watching sites whose name only contains an excluded domain", () => {
    const settings = { ...DEFAULT_SETTINGS, excludedDomains: ["x.example"] };
    expect(isWatching(settings, "netflix.example")).toBe(true);
    expect(isWatching(settings, "x.example.shop")).toBe(true);
  });

  it("stays off everywhere while paused", () => {
    expect(isWatching({ ...DEFAULT_SETTINGS, enabled: false }, "shop.example")).toBe(false);
  });
});
