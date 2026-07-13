import type { RiskContext, SeverityLevel } from "./types";

export function riskScore(context: RiskContext, expensiveThreshold = 150): number {
  const base: Record<string, number> = { product_view: 1, add_to_cart: 2, cart_open: 2, checkout: 3, payment: 4 };
  let score = base[context.trigger] || 0;
  if ((context.price || context.cartTotal || 0) >= expensiveThreshold) score += 2;
  if (context.budgetRemaining !== undefined && context.budgetRemaining < 0) score += 4;
  else if (context.budgetRemaining !== undefined && context.budgetRemaining < ((context.monthlySpent || 0) * .15)) score += 2;
  if (context.isLateNight) score += 2;
  if (context.visitCount > 1) score += 1;
  if (context.overrideCountInSession > 1) score += 2;
  if (context.isDiscounted) score += 1;
  if (context.isDeferredItem) score -= 1;
  return score;
}

export function severityForRisk(score: number, configured: SeverityLevel): SeverityLevel {
  if (configured === 0) return 0;
  return Math.min(configured, Math.max(1, Math.ceil(score / 3))) as SeverityLevel;
}

export function delayFor(price: number | undefined, base: number, doubled: boolean): number {
  let seconds = base;
  if (price !== undefined) seconds = price < 15 ? Math.min(base, 30) : price < 50 ? Math.max(base, 30) : price < 150 ? Math.max(base, 60) : Math.max(base, 300);
  return doubled ? seconds * 2 : seconds;
}
