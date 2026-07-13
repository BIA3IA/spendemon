import type { RiskContext, SeverityLevel } from "./types";

export function riskScore(context: RiskContext): number {
  const base: Record<string, number> = { product_view: 1, add_to_cart: 2, cart_open: 2, checkout: 3, payment: 4 };
  let score = base[context.trigger] || 0;
  if (context.isLateNight) score += 2;
  if (context.visitCount > 1) score += 1;
  if (context.visitCount > 3) score += 1;
  if (context.overrideCountInSession > 1) score += 2;
  if (context.isKnownImpulseSite) score += 1;
  if (context.isDeferredItem) score += 2;
  return score;
}

export function severityForRisk(score: number, configured: SeverityLevel): SeverityLevel {
  if (configured === 0) return 0;
  return Math.min(configured, Math.max(1, Math.ceil(score / 3))) as SeverityLevel;
}

export function delayFor(base: number, doubled: boolean): number {
  const seconds = Math.max(0, base);
  return doubled ? seconds * 2 : seconds;
}
