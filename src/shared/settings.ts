import type { ExtensionSettings } from "./types";

export function isExcluded(settings: ExtensionSettings, hostname: string): boolean {
  return settings.excludedDomains.some((domain) => hostname.includes(domain));
}

/** Whether Spendemon should do anything at all on this site. */
export function isWatching(settings: ExtensionSettings, hostname: string): boolean {
  return settings.enabled && !isExcluded(settings, hostname);
}
