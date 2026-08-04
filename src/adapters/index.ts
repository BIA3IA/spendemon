import { aliexpressAdapter } from "./aliexpress";
import { amazonAdapter } from "./amazon";
import { genericAdapter } from "./generic";
import { zalandoAdapter } from "./zalando";
import type { SiteAdapter } from "../shared/types";

const adapters = [amazonAdapter, zalandoAdapter, aliexpressAdapter];

/** Site-specific adapter for the host, or the universal generic one. */
export function getAdapter(hostname = location.hostname): SiteAdapter {
  return (
    adapters.find((adapter) => adapter.domains.some((domain) => hostname.includes(domain))) ||
    genericAdapter
  );
}
