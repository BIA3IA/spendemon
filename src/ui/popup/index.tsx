import { useEffect, useState } from "react";
import type { ExtensionSettings, GuardianState } from "../../shared/types";
import { Button, cardStyle, mount, pageStyle, send } from "../shared";
import { webext } from "../../shared/webext";

function Popup() {
  const [state, setState] = useState<GuardianState>(); const [domain, setDomain] = useState<string>(); const [contentActive, setContentActive] = useState<boolean>();
  useEffect(() => { void (async () => {
    const [nextState, tabs] = await Promise.all([send<GuardianState>({ type: "get-state" }), webext.tabs.query({ active: true, currentWindow: true })]);
    setState(nextState); const tab = tabs[0]; setDomain(tab?.url ? new URL(tab.url).hostname : undefined);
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
  return <main style={{ ...pageStyle, minHeight: 0, padding: 18 }}><header><small style={{ color: "#c9a7ef", fontWeight: 800, letterSpacing: ".12em" }}>◉ SPENDEMON</small><h1 style={{ margin: "5px 0" }}>{settings.enabled ? "Ti sta osservando." : "Sta dormendo."}</h1><p style={{ color: "#d6c1e9", margin: 0 }}>Guardiano locale contro le decisioni discutibili.</p></header>
    <section style={cardStyle}><strong>Il carrello non ti possiede.</strong><p style={{ marginBottom: 9, color: "#cbb4e0" }}>{stats.avoidedCount} acquisti evitati</p>{stats.avoidedCount > 0 && <Button secondary onClick={() => void send<GuardianState>({ type: "reset-avoided" }).then(setState)}>Azzera evitati</Button>}</section>
    <section style={{ display: "grid", marginTop: 12 }}><Button onClick={() => void update({ enabled: !settings.enabled })}>{settings.enabled ? "Metti in pausa" : "Riattiva"}</Button></section>
    {domain && <section style={cardStyle}><small>Sito attuale: {domain}</small><p style={{ margin: "7px 0", color: contentActive ? "#c9f5bd" : "#ffcbcb" }}>{contentActive ? "● Guardiano attivo su questa pagina" : "● Guardiano non collegato — ricarica la pagina"}</p><div style={{ marginTop: 9 }}><Button secondary onClick={() => void update({ excludedDomains: sitePaused ? settings.excludedDomains.filter((item) => item !== domain) : [...settings.excludedDomains, domain] })}>{sitePaused ? "Riattiva su questo sito" : "Ignora questo sito"}</Button></div></section>}
    <footer style={{ display: "flex", gap: 14, marginTop: 16 }}><a href="options.html" target="_blank" style={{ color: "#d8b6ff" }}>Impostazioni</a><a href="dashboard.html" target="_blank" style={{ color: "#d8b6ff" }}>Archivio ({state.wishlist.filter((item) => item.status === "waiting").length})</a></footer>
  </main>;
}
mount(Popup);
