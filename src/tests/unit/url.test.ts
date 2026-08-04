import { describe, expect, it } from "vitest";
import { normalizeUrl } from "../../shared/url";

describe("normalizeUrl", () =>
  it("removes tracking and fragments while keeping meaningful parameters", () => {
    expect(normalizeUrl("https://shop.example/item?utm_source=a&size=m#section")).toBe(
      "https://shop.example/item?size=m",
    );
  }));
