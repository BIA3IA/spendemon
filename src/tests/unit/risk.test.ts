import { describe, expect, it } from "vitest";
import { delayFor, riskScore, severityForRisk } from "../../shared/risk";

describe("risk scoring", () => {
  it("escalates late expensive payment over budget", () => {
    const score = riskScore({ trigger: "payment", price: 180, monthlySpent: 100, budgetRemaining: -20, visitCount: 3, overrideCountInSession: 2, isLateNight: true, isDiscounted: true, isKnownImpulseSite: false, isDeferredItem: false });
    expect(score).toBeGreaterThanOrEqual(14); expect(severityForRisk(score, 4)).toBe(4); expect(delayFor(180, 30, true)).toBe(600);
  });
});
