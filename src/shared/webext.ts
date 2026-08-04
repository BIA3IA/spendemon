/**
 * The WebExtension API surface. Firefox exposes a Promise-based `browser`
 * global; Chrome/Chromium exposes the compatible `chrome` global.
 */
export const webext =
  (globalThis as typeof globalThis & { browser?: typeof chrome }).browser ?? chrome;
