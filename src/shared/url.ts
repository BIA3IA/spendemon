const PRIVATE_PARAMS = /^(utm_|fbclid$|gclid$|ref$|ref_|affiliate|session|token|sid$|tracking)/i;

/**
 * Canonical form of a URL for identifying a product: drop the fragment and any
 * tracking/session query parameters, and trim a trailing slash. Returns "" for
 * anything that isn't a valid URL.
 */
export function normalizeUrl(value: string): string {
  try {
    const url = new URL(value);
    url.hash = "";
    for (const key of [...url.searchParams.keys()]) {
      if (PRIVATE_PARAMS.test(key)) url.searchParams.delete(key);
    }
    url.search = url.searchParams.toString();
    return url.toString().replace(/\/$/, "");
  } catch {
    return "";
  }
}

/** Like normalizeUrl, but only returns http(s) URLs (used before persisting). */
export function safeUrl(value: string): string | undefined {
  const normalized = normalizeUrl(value);
  return normalized.startsWith("http") ? normalized : undefined;
}
