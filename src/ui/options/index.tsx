import { useEffect, useState } from "react";
import type { ExtensionSettings, GuardianState } from "../../shared/types";
import { Button, cardStyle, mount, pageStyle, send, Toggle } from "../shared";

function Options() {
  const [state, setState] = useState<GuardianState>(); const [saved, setSaved] = useState(false);
  useEffect(() => { void send<GuardianState>({ type: "get-state" }).then(setState); }, []);
  if (!state) return <main style={{ ...pageStyle, padding: 28 }}>Caricamento…</main>;
  const s = state.settings;
  const change = (next: Partial<ExtensionSettings>) => { setState({ ...state, settings: { ...s, ...next } }); setSaved(false); };
  const save = async () => { setState(await send<GuardianState>({ type: "update-settings", settings: state.settings })); setSaved(true); };
  const resetAvoided = async () => { if (confirm("Azzerare gli acquisti evitati e rimuoverli dalla cronologia locale?")) setState(await send<GuardianState>({ type: "reset-avoided" })); };
  const input: React.CSSProperties = { width: "100%", boxSizing: "border-box", borderRadius: 8, padding: 9, border: "1px solid #7851a7", background: "#0d0715", color: "white" };
  return <main style={{ ...pageStyle, maxWidth: 760, padding: 28, margin: "auto" }}><small style={{ color: "#c9a7ef", fontWeight: 800, letterSpacing: ".12em" }}>SPENDEMON / CONFIGURAZIONE LOCALE</small><h1>Impostazioni del guardiano</h1><p>Ogni dato resta nel browser. Nessuna telemetria, nessun backend, nessun dato di pagamento.</p>
    <section style={cardStyle}><h2>Intervento</h2><p style={{ color: "#d9c0ed" }}>Modalità alta sempre attiva. Spendemon non negozia con il checkout.</p><label>Timer base, secondi <input type="text" inputMode="numeric" pattern="[0-9]*" value={s.defaultDelaySeconds} onChange={(e) => { const value = e.target.value.replace(/\D/g, ""); change({ defaultDelaySeconds: value ? Math.min(3600, Number(value)) : 0 }); }} style={input}/></label></section>
    <section style={cardStyle}><h2>Accessibilità e privacy</h2><p><Toggle checked={s.enableAnimations} onChange={() => change({ enableAnimations: !s.enableAnimations })}>Abilita animazioni</Toggle></p><p><Toggle checked={s.reducedMotion} onChange={() => change({ reducedMotion: !s.reducedMotion })}>Riduci movimento</Toggle></p></section>
    <section style={cardStyle}><h2>Statistiche locali</h2><p>{state.stats.avoidedCount} acquisti evitati registrati.</p><Button secondary onClick={() => void resetAvoided()}>Azzera acquisti evitati</Button></section>
    <section style={{ display: "flex", gap: 10, marginTop: 18 }}><Button onClick={() => void save()}>Salva impostazioni</Button><Button secondary onClick={() => { if (confirm("Eliminare impostazioni, wishlist e statistiche locali?")) void send({ type: "delete-all-data" }).then(() => location.reload()); }}>Cancella tutti i dati</Button>{saved && <span style={{ alignSelf: "center", color: "#c9f5bd" }}>Salvato localmente.</span>}</section>
  </main>;
}
mount(Options);
