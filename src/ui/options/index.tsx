import { useEffect, useState } from "react";
import type { ExtensionSettings, GuardianState } from "../../shared/types";
import { Brand, Button, cardStyle, mount, pageStyle, send, Stat, theme, Toggle } from "../shared";

function Options() {
  const [state, setState] = useState<GuardianState>();
  const [saved, setSaved] = useState(false);
  useEffect(() => { void send<GuardianState>({ type: "get-state" }).then(setState); }, []);
  if (!state) return <main style={{ ...pageStyle, padding: 28 }}>Caricamento…</main>;
  const s = state.settings;
  const change = (next: Partial<ExtensionSettings>) => { setState({ ...state, settings: { ...s, ...next } }); setSaved(false); };
  const save = async () => { setState(await send<GuardianState>({ type: "update-settings", settings: state.settings })); setSaved(true); };
  const resetProgress = async () => { if (confirm("Azzerare tutti gli acquisti e tutte le statistiche? Le impostazioni restano invariate.")) setState(await send<GuardianState>({ type: "reset-progress" })); };
  const input: React.CSSProperties = { width: "100%", boxSizing: "border-box", borderRadius: 9, padding: 10, border: `1px solid ${theme.borderBright}`, background: "#0d0715", color: "white", font: "inherit" };
  const h2: React.CSSProperties = { margin: "0 0 4px", fontSize: 18 };
  const note: React.CSSProperties = { color: theme.muted, margin: "0 0 12px" };
  return <main style={{ ...pageStyle, maxWidth: 640, padding: 28, margin: "auto" }}>
    <Brand subtitle="CONFIGURAZIONE LOCALE" />
    <h1 style={{ margin: "10px 0 4px" }}>Impostazioni del guardiano</h1>
    <p style={note}>Ogni dato resta nel browser. Nessuna telemetria, nessun backend, nessun dato di pagamento.</p>

    <section style={cardStyle}>
      <h2 style={h2}>La pausa</h2>
      <p style={note}>L’unica cosa da regolare. Spendemon non negozia con il checkout: cambia solo quanto dura il respiro prima di sbloccare il pulsante.</p>
      <label style={{ display: "block" }}>Timer base (secondi)
        <input type="text" inputMode="numeric" pattern="[0-9]*" value={s.defaultDelaySeconds} onChange={(e) => { const value = e.target.value.replace(/\D/g, ""); change({ defaultDelaySeconds: value ? Math.min(3600, Number(value)) : 0 }); }} style={input} />
      </label>
      <p style={{ ...note, margin: "8px 0 0" }}>A tarda notte la pausa raddoppia automaticamente.</p>
    </section>

    <section style={cardStyle}>
      <h2 style={h2}>Aspetto e accessibilità</h2>
      <div style={{ display: "grid", gap: 12, marginTop: 8 }}>
        <Toggle checked={s.enableMascot} onChange={() => change({ enableMascot: !s.enableMascot })}>Mostra la creatura (occhi) nell’overlay</Toggle>
        <Toggle checked={s.enableAnimations} onChange={() => change({ enableAnimations: !s.enableAnimations })}>Abilita animazioni</Toggle>
        <Toggle checked={s.reducedMotion} onChange={() => change({ reducedMotion: !s.reducedMotion })}>Riduci movimento</Toggle>
      </div>
    </section>

    <section style={cardStyle}>
      <h2 style={h2}>Siti ignorati</h2>
      {s.excludedDomains.length ? <ul style={{ listStyle: "none", padding: 0, margin: "6px 0 0", display: "grid", gap: 8 }}>{s.excludedDomains.map((domain) => <li key={domain} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, padding: "8px 12px", border: `1px solid ${theme.border}`, borderRadius: 10, background: theme.panelSoft }}><span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{domain}</span><Button secondary onClick={() => change({ excludedDomains: s.excludedDomains.filter((d) => d !== domain) })}>Riattiva</Button></li>)}</ul> : <p style={note}>Nessun sito ignorato. Puoi metterne in pausa uno dal popup.</p>}
    </section>

    <section style={cardStyle}>
      <h2 style={h2}>Statistiche locali</h2>
      <div style={{ display: "flex", gap: 26, margin: "10px 0 14px", flexWrap: "wrap" }}>
        <Stat label="Evitati" value={state.stats.avoidedCount} tone="positive" />
        <Stat label="Rinviati" value={state.stats.deferredCount} />
        <Stat label="Override" value={state.stats.overrideCount} />
      </div>
      <Button secondary onClick={() => void resetProgress()}>Azzera acquisti e statistiche</Button>
      <p style={{ ...note, margin: "10px 0 0" }}>Azzera tutti i conteggi, la cronologia e la quarantena. Le impostazioni non vengono toccate.</p>
    </section>

    <section style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap", alignItems: "center" }}>
      <Button onClick={() => void save()}>Salva impostazioni</Button>
      <Button danger onClick={() => { if (confirm("Eliminare impostazioni, wishlist e statistiche locali?")) void send({ type: "delete-all-data" }).then(() => location.reload()); }}>Cancella tutti i dati</Button>
      {saved && <span style={{ color: theme.positive }}>Salvato localmente.</span>}
    </section>
  </main>;
}
mount(Options);
