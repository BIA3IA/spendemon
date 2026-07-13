import { interpolate, selectMessage } from "../messages/messageEngine";
import { clearData, deferPurchase, getState, incrementVisit, noteMessage, recordAttempt, resetProgress, setContentStatus, updateSettings, updateWishlist } from "../storage/storageService";
import { normalizeUrl } from "../shared/url";
import type { DeferredPurchase, Message } from "../shared/types";
import { webext } from "../shared/webext";

webext.runtime.onInstalled.addListener(async () => { await getState(); });
webext.runtime.onMessage.addListener((message: Message, _sender, respond) => {
  void (async () => {
    if (message.type === "get-state") return respond(await getState());
    if (message.type === "update-settings") return respond(await updateSettings(message.settings));
    if (message.type === "update-wishlist") return respond(await updateWishlist(message.id, message.status));
    if (message.type === "reset-progress") return respond(await resetProgress());
    if (message.type === "content-ready") { await setContentStatus(message.domain); return respond({ ok: true }); }
    if (message.type === "delete-all-data") { await clearData(); return respond({ ok: true }); }
    if (message.type === "record-attempt") return respond(await recordAttempt(message.attempt));
    if (message.type === "visit-product") return respond(await incrementVisit(message.normalizedUrl));
    if (message.type === "defer") {
      const now = new Date(); const item: DeferredPurchase = { id: crypto.randomUUID(), url: message.product.url, normalizedUrl: normalizeUrl(message.product.url), domain: message.product.domain, productName: message.product.name, imageUrl: message.product.imageUrl, addedAt: now.toISOString(), unlockAt: new Date(now.getTime() + message.waitHours * 3_600_000).toISOString(), status: "waiting", visitCount: 0 };
      const state = await deferPurchase(item);
      await recordAttempt({ domain: item.domain, url: item.url, productName: item.productName, trigger: "checkout", action: "deferred", sessionId: "background" });
      return respond({ state, item });
    }
    if (message.type === "select-message") {
      const state = await getState();
      const selected = selectMessage(message.trigger, state.settings.severity, message.context, state.messageHistory);
      if (selected) await noteMessage(selected.id);
      return respond(selected ? { ...selected, text: interpolate(selected.text, message.context) } : null);
    }
  })().catch((error) => respond({ error: error instanceof Error ? error.message : "Storage error" }));
  return true;
});
