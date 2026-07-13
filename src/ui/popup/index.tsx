import { useEffect, useState } from "react";
import type { ExtensionSettings, GuardianState } from "../../shared/types";
import { Brand, Button, cardStyle, mount, pageStyle, send, Stat, theme } from "../shared";
import { webext } from "../../shared/webext";

function Popup() {
  const [state, setState] = useState<GuardianState>();
  const [domain, setDomain] = useState<string>();
  const [contentActive, setContentActive] = useState<boolean>();
  useEffect(() => { void (async () => {
    const [nextState, tabs] = await Promise.all([send<GuardianState>({ type: "get-state" }), webext.tabs.query({ active: true, currentWindow: true })]);
    setState(nextState); const tab = tabs[0];
    setDomain(tab?.url && /^https?:/.test(tab.url) ? new URL(tab.url).hostname : undefined);
    if (!tab?.id) return setContentActive(false);
    try {
      const response = await webext.tabs.sendMessage(tab.id, { type: "spendemon-ping" }) as { ready?: boolean };
      setContentActive(Boolean(response?.ready));
    } catch { setContentActive(false); }
  })(); }, []);
  if (!state) return <main style={{ ...pageStyle, padding: 18 }}>Spendemon si sta svegliando…</main>;
  const { settings, stats } = state;
  const update = async (change: Partial<ExtensionSettings>) => setState(await send<GuardianState>({ type: "update-settings", settings: change }));
  const sitePaused = Boolean(domain && settings.excludedDomains.some((item) => domain.includes(item)));
  const waiting = state.wishlist.filter((item) => item.status === "waiting").length;
  return <main style={{ ...pageStyle, minHeight: 0, padding: 18 }}>
    <header><Brand /><h1 style={{ margin: "10px 0 4px", fontSize: 22 }}>{settings.enabled ? "Ti sta osservando." : "Sta dormendo."}</h1><p style={{ color: theme.muted, margin: 0 }}>Un guardiano locale contro le decisioni discutibili.</p></header>

    <section style={{ ...cardStyle, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
      <Stat label="Acquisti evitati" value={stats.avoidedCount} tone="positive" />
      <Stat label="In quarantena" value={waiting} />
      <Stat label="Rinviati" value={stats.deferredCount} />
      <Stat label="Override" value={stats.overrideCount} />
    </section>

    <section style={{ display: "grid", marginTop: 12 }}>
      <Button full onClick={() => void update({ enabled: !settings.enabled })}>{settings.enabled ? "Metti in pausa" : "Riattiva"}</Button>
    </section>

    {domain && <section style={cardStyle}>
      <small style={{ color: theme.muted }}>Sito attuale</small>
      <p style={{ margin: "3px 0 7px", fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{domain}</p>
      <p style={{ margin: "0 0 10px", color: contentActive ? theme.positive : theme.danger }}>{contentActive ? "● Guardiano attivo su questa pagina" : "● Non collegato — ricarica la pagina"}</p>
      <Button secondary full onClick={() => void update({ excludedDomains: sitePaused ? settings.excludedDomains.filter((item) => item !== domain) : [...settings.excludedDomains, domain] })}>{sitePaused ? "Riattiva su questo sito" : "Ignora questo sito"}</Button>
    </section>}

    <footer style={{ display: "flex", gap: 16, marginTop: 16 }}>
      <a href="options.html" target="_blank" style={{ color: theme.accentSoft, fontWeight: 700 }}>Impostazioni</a>
      <a href="dashboard.html" target="_blank" style={{ color: theme.accentSoft, fontWeight: 700 }}>Archivio ({waiting})</a>
    </footer>
  </main>;
}
mount(Popup);
