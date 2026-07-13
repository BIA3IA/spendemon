export type SeverityLevel = 0 | 1 | 2 | 3 | 4;
export type Personality = "gentle" | "strict" | "weird" | "ominous" | "chaos" | "custom";
export type MessageTone = "subtle" | "sarcastic" | "weird" | "ominous" | "horror_cute" | "financial" | "meta";
export type TriggerType = "product_view" | "add_to_cart" | "cart_open" | "checkout" | "payment" | "repeat_visit" | "late_night" | "budget_warning" | "budget_exceeded" | "cheap_item" | "expensive_item" | "discount" | "override" | "purchase_avoided";
export type AttemptAction = "viewed" | "added_to_cart" | "checkout_started" | "payment_attempted" | "continued" | "deferred" | "avoided" | "declared_purchased";

export interface Money { amount: number; currency: string; confidence: number }
export interface ProductInfo { name?: string; price?: Money; previousPrice?: Money; imageUrl?: string; availability?: string; domain: string; url: string; normalizedUrl: string; isDiscounted?: boolean }
export interface SiteAdapter {
  id: string; domains: string[];
  isProductPage(): boolean;
  getProductInfo(): ProductInfo | null;
  getCartTotal(): Money | null;
  findAddToCartButtons(): HTMLElement[];
  findCheckoutButtons(): HTMLElement[];
  findPaymentButtons(): HTMLElement[];
}
export interface GuardianMessage {
  id: string; trigger: TriggerType; tone: MessageTone; text: string;
  minSeverity: number; maxSeverity: number; minPrice?: number; maxPrice?: number;
  requiresKnownPrice?: boolean; timeRange?: { fromHour: number; toHour: number };
  cooldownMinutes?: number; weight?: number;
}
export interface ExtensionSettings {
  enabled: boolean; severity: SeverityLevel; personality: Personality;
  monthlyBudget?: number; currency: string; resetDay: number; defaultDelaySeconds: number;
  expensiveThreshold: number; lateNightFromHour: number; lateNightToHour: number;
  excludedDomains: string[]; includedDomains?: string[]; requireReason: boolean;
  enableSounds: boolean; enableMascot: boolean; enableAnimations: boolean;
  reducedMotion: boolean; localOnly: true;
}
export interface PurchaseAttempt {
  id: string; timestamp: string; domain: string; url?: string; productName?: string;
  price?: number; currency?: string; trigger: TriggerType; action: AttemptAction;
  reason?: string; sessionId: string;
}
export interface DeferredPurchase {
  id: string; url: string; normalizedUrl: string; domain: string; productName?: string;
  imageUrl?: string; price?: number; currency?: string; addedAt: string; unlockAt: string;
  status: "waiting" | "expired" | "purchased" | "dismissed"; reason?: string; visitCount: number;
}
export interface Stats { avoidedCount: number; deferredCount: number; continuedCount: number; savedAmount: number; declaredSpent: number; overrideCount: number }
export interface RiskContext {
  price?: number; cartTotal?: number; monthlySpent?: number; budgetRemaining?: number;
  visitCount: number; overrideCountInSession: number; isLateNight: boolean;
  isDiscounted: boolean; isKnownImpulseSite: boolean; isDeferredItem: boolean; trigger: TriggerType;
}
export interface GuardianState { version: 1; settings: ExtensionSettings; attempts: PurchaseAttempt[]; wishlist: DeferredPurchase[]; messageHistory: Record<string, number>; stats: Stats; contentStatus?: { domain: string; timestamp: string } }

export type Message =
  | { type: "record-attempt"; attempt: Omit<PurchaseAttempt, "id" | "timestamp"> }
  | { type: "defer"; product: ProductInfo; waitHours: number; reason?: string }
  | { type: "get-state" }
  | { type: "update-settings"; settings: Partial<ExtensionSettings> }
  | { type: "update-wishlist"; id: string; status: DeferredPurchase["status"] }
  | { type: "reset-avoided" }
  | { type: "delete-all-data" }
  | { type: "visit-product"; normalizedUrl: string }
  | { type: "content-ready"; domain: string }
  | { type: "select-message"; trigger: TriggerType; context: Record<string, string | number | undefined> };

export const DEFAULT_SETTINGS: ExtensionSettings = {
  enabled: true, severity: 4, personality: "weird", currency: "EUR", resetDay: 1,
  defaultDelaySeconds: 30, expensiveThreshold: 150, lateNightFromHour: 23,
  lateNightToHour: 6, excludedDomains: [], requireReason: true, enableSounds: false,
  enableMascot: true, enableAnimations: true, reducedMotion: false, localOnly: true
};
