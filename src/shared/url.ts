const PRIVATE_PARAMS = /^(utm_|fbclid$|gclid$|ref$|ref_|affiliate|session|token|sid$|tracking)/i;

export function normalizeUrl(value: string): string {
  try {
    const url = new URL(value);
    url.hash = "";
    for (const key of [...url.searchParams.keys()]) if (PRIVATE_PARAMS.test(key)) url.searchParams.delete(key);
    url.search = url.searchParams.toString();
    return url.toString().replace(/\/$/, "");
  } catch { return ""; }
}

export function safeUrl(value: string): string | undefined {
  const normalized = normalizeUrl(value);
  return normalized.startsWith("http") ? normalized : undefined;
}
