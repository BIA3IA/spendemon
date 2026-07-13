/** Native Promise-based API in Firefox; Chrome compatibility fallback elsewhere. */
export const webext = (globalThis as typeof globalThis & { browser?: typeof chrome }).browser ?? chrome;
