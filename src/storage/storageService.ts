import { DEFAULT_SETTINGS, type DeferredPurchase, type ExtensionSettings, type GuardianState, type PurchaseAttempt, type Stats } from "../shared/types";
import { safeUrl } from "../shared/url";
import { webext } from "../shared/webext";

const KEY = "spendemon-state";
const EMPTY_STATS: Stats = { avoidedCount: 0, deferredCount: 0, continuedCount: 0, overrideCount: 0 };
const fresh = (): GuardianState => ({ version: 1, settings: { ...DEFAULT_SETTINGS }, attempts: [], wishlist: [], messageHistory: {}, stats: { ...EMPTY_STATS } });

function storage(): chrome.storage.StorageArea { return webext.storage.local; }

// Serialise every read-modify-write so concurrent messages cannot clobber each other's state.
let chain: Promise<unknown> = Promise.resolve();
function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(fn, fn);
  chain = run.then(() => undefined, () => undefined);
  return run;
}

export async function getState(): Promise<GuardianState> {
  const result = await storage().get(KEY); const stored = result[KEY] as Partial<GuardianState> | undefined;
  if (!stored || stored.version !== 1) return fresh();
  return { ...fresh(), ...stored, settings: { ...DEFAULT_SETTINGS, ...stored.settings, severity: 4, localOnly: true }, stats: { ...EMPTY_STATS, ...stored.stats }, attempts: stored.attempts || [], wishlist: stored.wishlist || [], messageHistory: stored.messageHistory || {} };
}
export async function saveState(state: GuardianState): Promise<void> { await storage().set({ [KEY]: state }); }
function mutate(apply: (state: GuardianState) => void): Promise<GuardianState> {
  return withLock(async () => { const state = await getState(); apply(state); await saveState(state); return state; });
}

export function updateSettings(change: Partial<ExtensionSettings>): Promise<GuardianState> {
  return mutate((state) => { state.settings = { ...state.settings, ...change, severity: 4, localOnly: true }; });
}
export function recordAttempt(input: Omit<PurchaseAttempt, "id" | "timestamp">): Promise<GuardianState> {
  return mutate((state) => {
    const url = input.url ? safeUrl(input.url) : undefined;
    const attempt: PurchaseAttempt = { ...input, url, id: crypto.randomUUID(), timestamp: new Date().toISOString() };
    state.attempts.unshift(attempt); state.attempts = state.attempts.slice(0, 1000);
    if (attempt.action === "continued") { state.stats.continuedCount++; state.stats.overrideCount++; }
    if (attempt.action === "avoided") state.stats.avoidedCount++;
  });
}
export function deferPurchase(item: DeferredPurchase): Promise<GuardianState> {
  return mutate((state) => { state.wishlist = [item, ...state.wishlist.filter(({ normalizedUrl }) => normalizedUrl !== item.normalizedUrl)]; state.stats.deferredCount++; });
}
export function updateWishlist(id: string, status: DeferredPurchase["status"]): Promise<GuardianState> {
  return mutate((state) => { const item = state.wishlist.find((entry) => entry.id === id); if (item) item.status = status; });
}
export function incrementVisit(normalizedUrl: string): Promise<{ deferred: boolean; visitCount: number }> {
  return withLock(async () => {
    const state = await getState(); const item = state.wishlist.find((entry) => entry.normalizedUrl === normalizedUrl);
    if (item) { item.visitCount++; await saveState(state); }
    return { deferred: Boolean(item), visitCount: item?.visitCount ?? 0 };
  });
}
export function setContentStatus(domain: string): Promise<GuardianState> {
  return mutate((state) => { state.contentStatus = { domain, timestamp: new Date().toISOString() }; });
}
// Azzera acquisti e statistiche, mantenendo le impostazioni.
export function resetProgress(): Promise<GuardianState> {
  return mutate((state) => { state.stats = { ...EMPTY_STATS }; state.attempts = []; state.wishlist = []; state.messageHistory = {}; });
}
export function noteMessage(id: string): Promise<GuardianState> {
  return mutate((state) => { state.messageHistory[id] = Date.now(); });
}
export async function clearData(): Promise<void> { await withLock(async () => { await storage().remove(KEY); }); }
