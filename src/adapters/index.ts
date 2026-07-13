import { aliexpressAdapter } from "./aliexpress";
import { amazonAdapter } from "./amazon";
import { genericAdapter } from "./generic";
import { zalandoAdapter } from "./zalando";
import type { SiteAdapter } from "../shared/types";

const adapters = [amazonAdapter, zalandoAdapter, aliexpressAdapter];
export function getAdapter(hostname = location.hostname): SiteAdapter { return adapters.find((adapter) => adapter.domains.some((domain) => hostname.includes(domain))) || genericAdapter; }
