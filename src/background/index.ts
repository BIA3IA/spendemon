import { selectMessage } from "../messages/messageEngine";
import { clearData, deferPurchase, getState, noteMessage, recordAttempt, resetAvoidedStats, saveState, updateSettings, updateWishlist } from "../storage/storageService";
import { normalizeUrl } from "../shared/url";
import type { DeferredPurchase, Message } from "../shared/types";
import { webext } from "../shared/webext";

webext.runtime.onInstalled.addListener(async () => { await getState(); });
webext.runtime.onMessage.addListener((message: Message, _sender, respond) => {
  void (async () => {
    if (message.type === "get-state") return respond(await getState());
    if (message.type === "update-settings") return respond(await updateSettings(message.settings));
    if (message.type === "update-wishlist") return respond(await updateWishlist(message.id, message.status));
    if (message.type === "reset-avoided") return respond(await resetAvoidedStats());
    if (message.type === "content-ready") { const state = await getState(); state.contentStatus = { domain: message.domain, timestamp: new Date().toISOString() }; await saveState(state); return respond({ ok: true }); }
    if (message.type === "delete-all-data") { await clearData(); return respond({ ok: true }); }
    if (message.type === "record-attempt") return respond(await recordAttempt(message.attempt));
    if (message.type === "visit-product") {
      const state = await getState(); const item = state.wishlist.find((entry) => entry.normalizedUrl === message.normalizedUrl);
      if (item) { item.visitCount++; await webext.storage.local.set({ "spendemon-state": state }); }
      return respond({ deferred: Boolean(item), item });
    }
    if (message.type === "defer") {
      const now = new Date(); const item: DeferredPurchase = { id: crypto.randomUUID(), url: message.product.url, normalizedUrl: normalizeUrl(message.product.url), domain: message.product.domain, productName: message.product.name, imageUrl: message.product.imageUrl, price: message.product.price?.amount, currency: message.product.price?.currency, addedAt: now.toISOString(), unlockAt: new Date(now.getTime() + message.waitHours * 3_600_000).toISOString(), status: "waiting", reason: message.reason, visitCount: 0 };
      const state = await deferPurchase(item); await recordAttempt({ domain: item.domain, url: item.url, productName: item.productName, price: item.price, currency: item.currency, trigger: "checkout", action: "deferred", reason: item.reason, sessionId: "background" });
      return respond({ state, item });
    }
    if (message.type === "select-message") {
      const state = await getState(); const selected = selectMessage(message.trigger, state.settings.severity, message.context, state.messageHistory);
      if (selected) await noteMessage(selected.id);
      return respond(selected ? { ...selected, text: selected.text.replace(/{{(\w+)}}/g, (_, key) => String(message.context[key] ?? "—")) } : null);
    }
  })().catch((error) => respond({ error: error instanceof Error ? error.message : "Storage error" }));
  return true;
});
