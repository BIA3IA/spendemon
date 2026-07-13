import { DEFAULT_SETTINGS, type DeferredPurchase, type ExtensionSettings, type GuardianState, type PurchaseAttempt, type Stats } from "../shared/types";
import { safeUrl } from "../shared/url";
import { webext } from "../shared/webext";

const KEY = "spendemon-state";
const EMPTY_STATS: Stats = { avoidedCount: 0, deferredCount: 0, continuedCount: 0, savedAmount: 0, declaredSpent: 0, overrideCount: 0 };
const fresh = (): GuardianState => ({ version: 1, settings: { ...DEFAULT_SETTINGS }, attempts: [], wishlist: [], messageHistory: {}, stats: { ...EMPTY_STATS } });

function storage(): chrome.storage.StorageArea { return webext.storage.local; }
export async function getState(): Promise<GuardianState> {
  const result = await storage().get(KEY); const stored = result[KEY] as Partial<GuardianState> | undefined;
  if (!stored || stored.version !== 1) return fresh();
  return { ...fresh(), ...stored, settings: { ...DEFAULT_SETTINGS, ...stored.settings, severity: 4 }, stats: { ...EMPTY_STATS, ...stored.stats }, attempts: stored.attempts || [], wishlist: stored.wishlist || [], messageHistory: stored.messageHistory || {} };
}
export async function saveState(state: GuardianState): Promise<void> { await storage().set({ [KEY]: state }); }
export async function updateSettings(change: Partial<ExtensionSettings>): Promise<GuardianState> { const state = await getState(); state.settings = { ...state.settings, ...change, severity: 4, localOnly: true }; await saveState(state); return state; }
export async function recordAttempt(input: Omit<PurchaseAttempt, "id" | "timestamp">): Promise<GuardianState> {
  const state = await getState(); const url = input.url ? safeUrl(input.url) : undefined;
  const attempt: PurchaseAttempt = { ...input, url, id: crypto.randomUUID(), timestamp: new Date().toISOString() };
  state.attempts.unshift(attempt); state.attempts = state.attempts.slice(0, 1000);
  if (attempt.action === "continued") { state.stats.continuedCount++; state.stats.overrideCount++; }
  if (attempt.action === "avoided") { state.stats.avoidedCount++; state.stats.savedAmount += attempt.price || 0; }
  await saveState(state); return state;
}
export async function deferPurchase(item: DeferredPurchase): Promise<GuardianState> { const state = await getState(); state.wishlist = [item, ...state.wishlist.filter(({ normalizedUrl }) => normalizedUrl !== item.normalizedUrl)]; state.stats.deferredCount++; await saveState(state); return state; }
export async function updateWishlist(id: string, status: DeferredPurchase["status"]): Promise<GuardianState> { const state = await getState(); const item = state.wishlist.find((entry) => entry.id === id); if (item) item.status = status; await saveState(state); return state; }
export async function resetAvoidedStats(): Promise<GuardianState> { const state = await getState(); state.stats.avoidedCount = 0; state.stats.savedAmount = 0; state.attempts = state.attempts.filter((attempt) => attempt.action !== "avoided"); await saveState(state); return state; }
export async function noteMessage(id: string): Promise<void> { const state = await getState(); state.messageHistory[id] = Date.now(); await saveState(state); }
export async function clearData(): Promise<void> { await storage().remove(KEY); }
