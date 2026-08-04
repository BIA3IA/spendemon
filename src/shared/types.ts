export type SeverityLevel = 0 | 1 | 2 | 3 | 4;
export type Language = "en" | "it";
export type MessageTone = "subtle" | "sarcastic" | "weird" | "ominous" | "horror_cute" | "meta";
export type TriggerType =
  | "product_view"
  | "add_to_cart"
  | "cart_open"
  | "checkout"
  | "payment"
  | "repeat_visit"
  | "late_night"
  | "override"
  | "purchase_avoided";
export type AttemptAction =
  | "viewed"
  | "added_to_cart"
  | "checkout_started"
  | "payment_attempted"
  | "continued"
  | "deferred"
  | "avoided";

export interface ProductInfo {
  name?: string;
  imageUrl?: string;
  domain: string;
  url: string;
  normalizedUrl: string;
}

export interface SiteAdapter {
  id: string;
  domains: string[];
  isProductPage(): boolean;
  getProductInfo(): ProductInfo | null;
}

export interface GuardianMessage {
  id: string;
  trigger: TriggerType;
  tone: MessageTone;
  text: string;
  minSeverity: number;
  maxSeverity: number;
  cooldownMinutes?: number;
  weight?: number;
}

export interface ExtensionSettings {
  enabled: boolean;
  language: Language;
  severity: SeverityLevel;
  defaultDelaySeconds: number;
  lateNightFromHour: number;
  lateNightToHour: number;
  excludedDomains: string[];
  enableMascot: boolean;
  enableAnimations: boolean;
  reducedMotion: boolean;
  localOnly: true;
}

export interface PurchaseAttempt {
  id: string;
  timestamp: string;
  domain: string;
  url?: string;
  productName?: string;
  trigger: TriggerType;
  action: AttemptAction;
  sessionId: string;
}

export interface DeferredPurchase {
  id: string;
  url: string;
  normalizedUrl: string;
  domain: string;
  productName?: string;
  imageUrl?: string;
  addedAt: string;
  unlockAt: string;
  status: "waiting" | "expired" | "purchased" | "dismissed";
  visitCount: number;
}

export interface Stats {
  avoidedCount: number;
  deferredCount: number;
  continuedCount: number;
  overrideCount: number;
}

export interface RiskContext {
  trigger: TriggerType;
  visitCount: number;
  overrideCountInSession: number;
  isLateNight: boolean;
  isKnownImpulseSite: boolean;
  isDeferredItem: boolean;
}

export interface GuardianState {
  version: 1;
  settings: ExtensionSettings;
  attempts: PurchaseAttempt[];
  wishlist: DeferredPurchase[];
  messageHistory: Record<string, number>;
  stats: Stats;
}

export type Message =
  | { type: "get-state" }
  | { type: "update-settings"; settings: Partial<ExtensionSettings> }
  | { type: "record-attempt"; attempt: Omit<PurchaseAttempt, "id" | "timestamp"> }
  | { type: "defer"; product: ProductInfo; waitHours: number }
  | { type: "update-wishlist"; id: string; status: DeferredPurchase["status"] }
  | { type: "visit-product"; normalizedUrl: string }
  | {
      type: "select-message";
      trigger: TriggerType;
      context: Record<string, string | number | undefined>;
    }
  | { type: "reset-progress" }
  | { type: "delete-all-data" };

export const DEFAULT_SETTINGS: ExtensionSettings = {
  enabled: true,
  language: "en",
  severity: 4,
  defaultDelaySeconds: 30,
  lateNightFromHour: 23,
  lateNightToHour: 6,
  excludedDomains: [],
  enableMascot: true,
  enableAnimations: true,
  reducedMotion: false,
  localOnly: true,
};
