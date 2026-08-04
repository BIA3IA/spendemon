import { describe, expect, it } from "vitest";
import { delayFor, riskScore, severityForRisk } from "../../shared/risk";

describe("risk scoring", () => {
  it("escalates a late-night payment on a returning, deferred item", () => {
    const score = riskScore({
      trigger: "payment",
      visitCount: 4,
      overrideCountInSession: 2,
      isLateNight: true,
      isKnownImpulseSite: true,
      isDeferredItem: true,
    });
    expect(score).toBeGreaterThanOrEqual(12);
    expect(severityForRisk(score, 4)).toBe(4);
    expect(delayFor(30, true)).toBe(60);
  });
  it("keeps a calm daytime product view low", () => {
    const score = riskScore({
      trigger: "product_view",
      visitCount: 1,
      overrideCountInSession: 0,
      isLateNight: false,
      isKnownImpulseSite: false,
      isDeferredItem: false,
    });
    expect(severityForRisk(score, 4)).toBe(1);
    expect(delayFor(30, false)).toBe(30);
  });
  it("honours the disabled severity", () => expect(severityForRisk(99, 0)).toBe(0));
});
