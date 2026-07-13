import { useEffect, useMemo, useState } from "react";
import type { AttemptAction, GuardianState } from "../../shared/types";
import { Brand, Button, cardStyle, mount, pageStyle, send, Stat, theme } from "../shared";

const ACTION_LABEL: Record<AttemptAction, string> = {
  viewed: "guardato", added_to_cart: "nel carrello", checkout_started: "checkout", payment_attempted: "pagamento",
  continued: "continuato", deferred: "in quarantena", avoided: "evitato"
};
const dayKey = (iso: string) => iso.slice(0, 10);

function Trend({ state }: { state: GuardianState }) {
  const days = useMemo(() => {
    const buckets: { label: string; avoided: number; deferred: number; continued: number }[] = [];
    const today = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today); d.setDate(today.getDate() - i);
      buckets.push({ label: d.toLocaleDateString("it-IT", { day: "2-digit", month: "2-digit" }), avoided: 0, deferred: 0, continued: 0 });
    }
    const index: Record<string, number> = {};
    for (let i = 13; i >= 0; i--) { const d = new Date(today); d.setDate(today.getDate() - i); index[dayKey(d.toISOString())] = 13 - i; }
    for (const attempt of state.attempts) {
      const slot = index[dayKey(attempt.timestamp)]; if (slot === undefined) continue;
      if (attempt.action === "avoided") buckets[slot].avoided++;
      else if (attempt.action === "deferred") buckets[slot].deferred++;
      else if (attempt.action === "continued") buckets[slot].continued++;
    }
    return buckets;
  }, [state.attempts]);
  const max = Math.max(1, ...days.map((d) => d.avoided + d.deferred + d.continued));
  return <section style={cardStyle}>
    <h2 style={{ margin: "0 0 4px", fontSize: 18 }}>Ultimi 14 giorni</h2>
    <p style={{ color: theme.muted, margin: "0 0 14px" }}>Ogni colonna è una giornata di tentazioni gestite.</p>
    <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 120 }} role="img" aria-label="Andamento degli ultimi 14 giorni">
      {days.map((d, i) => {
        const seg = (n: number, color: string) => n ? <span title={`${n}`} style={{ display: "block", height: `${(n / max) * 100}%`, background: color, borderRadius: 3 }} /> : null;
        return <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 2, height: "100%" }} title={`${d.label}`}>
          {seg(d.continued, "#7a5296")}{seg(d.deferred, theme.accentSoft)}{seg(d.avoided, theme.positive)}
        </div>;
      })}
    </div>
    <div style={{ display: "flex", gap: 16, marginTop: 12, flexWrap: "wrap", color: theme.muted, fontSize: 13 }}>
      <span><span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 3, background: theme.positive, marginRight: 6 }} />Evitati</span>
      <span><span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 3, background: theme.accentSoft, marginRight: 6 }} />Rinviati</span>
      <span><span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 3, background: "#7a5296", marginRight: 6 }} />Continuati</span>
    </div>
  </section>;
}

function Dashboard() {
  const [state, setState] = useState<GuardianState>();
  useEffect(() => { void send<GuardianState>({ type: "get-state" }).then(setState); }, []);
  if (!state) return <main style={{ ...pageStyle, padding: 28 }}>Il corridoio sta caricando…</main>;
  const waiting = state.wishlist.filter((item) => item.status === "waiting");
  const setStatus = async (id: string, status: "purchased" | "dismissed") => setState(await send<GuardianState>({ type: "update-wishlist", id, status }));
  return <main style={{ ...pageStyle, maxWidth: 900, padding: 28, margin: "auto" }}>
    <Brand subtitle="ARCHIVIO" />
    <h1 style={{ margin: "10px 0 0" }}>Decisioni messe in quarantena</h1>

    <section style={{ ...cardStyle, display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: 16 }}>
      <Stat label="Evitati" value={state.stats.avoidedCount} tone="positive" />
      <Stat label="Rinviati" value={state.stats.deferredCount} />
      <Stat label="In attesa" value={waiting.length} />
      <Stat label="Override" value={state.stats.overrideCount} />
    </section>

    <Trend state={state} />

    <h2 style={{ marginTop: 24 }}>Wishlist in attesa</h2>
    {waiting.length ? waiting.map((item) => {
      const unlocked = new Date(item.unlockAt) <= new Date();
      return <article key={item.id} style={cardStyle}>
        <strong style={{ fontSize: 16 }}>{item.productName || "Oggetto non identificato"}</strong>
        <p style={{ color: unlocked ? theme.positive : theme.muted, margin: "6px 0 10px" }}>{unlocked ? "● Il sigillo è scaduto — la scelta è di nuovo tua" : `○ Sigillo fino al ${new Date(item.unlockAt).toLocaleString("it-IT")}`}</p>
        <div style={{ display: "flex", gap: 9, alignItems: "center", flexWrap: "wrap" }}>
          <a style={{ color: theme.accentSoft, fontWeight: 700 }} href={item.url} target="_blank" rel="noreferrer">Riapri prodotto</a>
          <Button secondary onClick={() => void setStatus(item.id, "purchased")}>Segna acquistato</Button>
          <Button secondary onClick={() => void setStatus(item.id, "dismissed")}>Non lo voglio più</Button>
        </div>
      </article>;
    }) : <p style={{ color: theme.muted }}>Nessun oggetto in attesa. Per ora il carrello non ti possiede.</p>}

    <h2 style={{ marginTop: 24 }}>Cronologia sintetica</h2>
    {state.attempts.length ? state.attempts.slice(0, 25).map((attempt) => <p key={attempt.id} style={{ borderBottom: `1px solid ${theme.border}`, padding: "9px 0", margin: 0, color: theme.muted }}>{new Date(attempt.timestamp).toLocaleString("it-IT")} — <strong style={{ color: theme.text }}>{ACTION_LABEL[attempt.action]}</strong>{attempt.productName ? ` · ${attempt.productName}` : ""}</p>) : <p style={{ color: theme.muted }}>Ancora nessuna traccia.</p>}
  </main>;
}
mount(Dashboard);
