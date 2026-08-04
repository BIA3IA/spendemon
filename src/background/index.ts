import { interpolate, selectMessage } from "../messages/messageEngine";
import {
  clearData,
  deferPurchase,
  getState,
  incrementVisit,
  noteMessage,
  recordAttempt,
  resetProgress,
  updateSettings,
  updateWishlist,
} from "../storage/storageService";
import { normalizeUrl } from "../shared/url";
import type { DeferredPurchase, Message, ProductInfo, TriggerType } from "../shared/types";
import { webext } from "../shared/webext";

const HOUR_MS = 3_600_000;

webext.runtime.onInstalled.addListener(async () => {
  await getState();
});

webext.runtime.onMessage.addListener((message: Message, _sender, respond) => {
  void handle(message)
    .then(respond)
    .catch((error) => respond({ error: error instanceof Error ? error.message : "Storage error" }));
  return true; // keep the message channel open for the async response
});

async function handle(message: Message): Promise<unknown> {
  switch (message.type) {
    case "get-state":
      return getState();
    case "update-settings":
      return updateSettings(message.settings);
    case "update-wishlist":
      return updateWishlist(message.id, message.status);
    case "reset-progress":
      return resetProgress();
    case "delete-all-data":
      await clearData();
      return { ok: true };
    case "record-attempt":
      return recordAttempt(message.attempt);
    case "visit-product":
      return incrementVisit(message.normalizedUrl);
    case "defer":
      return defer(message.product, message.waitHours);
    case "select-message":
      return pickMessage(message.trigger, message.context);
  }
}

async function defer(product: ProductInfo, waitHours: number) {
  const now = new Date();
  const item: DeferredPurchase = {
    id: crypto.randomUUID(),
    url: product.url,
    normalizedUrl: normalizeUrl(product.url),
    domain: product.domain,
    productName: product.name,
    imageUrl: product.imageUrl,
    addedAt: now.toISOString(),
    unlockAt: new Date(now.getTime() + waitHours * HOUR_MS).toISOString(),
    status: "waiting",
    visitCount: 0,
  };
  const state = await deferPurchase(item);
  await recordAttempt({
    domain: item.domain,
    url: item.url,
    productName: item.productName,
    trigger: "checkout",
    action: "deferred",
    sessionId: "background",
  });
  return { state, item };
}

async function pickMessage(
  trigger: TriggerType,
  context: Record<string, string | number | undefined>,
) {
  const state = await getState();
  const selected = selectMessage(
    trigger,
    state.settings.severity,
    state.messageHistory,
    Date.now(),
    Math.random,
    state.settings.language,
  );
  if (!selected) return null;
  await noteMessage(selected.id);
  return { ...selected, text: interpolate(selected.text, context) };
}
