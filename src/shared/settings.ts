import type { ExtensionSettings } from "./types";

/** An ignored domain covers itself and its subdomains, not names that merely contain it. */
export function covers(domain: string, hostname: string): boolean {
  return hostname === domain || hostname.endsWith(`.${domain}`);
}

export function isExcluded(settings: ExtensionSettings, hostname: string): boolean {
  return settings.excludedDomains.some((domain) => covers(domain, hostname));
}

/** Whether Spendemon should do anything at all on this site. */
export function isWatching(settings: ExtensionSettings, hostname: string): boolean {
  return settings.enabled && !isExcluded(settings, hostname);
}
