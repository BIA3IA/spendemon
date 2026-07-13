import { useEffect, useState } from "react";
import { formatMoney } from "../../shared/currency";
import type { GuardianState } from "../../shared/types";
import { Button, cardStyle, mount, pageStyle, send } from "../shared";

function Dashboard() {
  const [state, setState] = useState<GuardianState>(); useEffect(() => { void send<GuardianState>({ type: "get-state" }).then(setState); }, []);
  if (!state) return <main style={{ ...pageStyle, padding: 28 }}>Il corridoio sta caricando…</main>;
  const waiting = state.wishlist.filter((item) => item.status === "waiting");
  const setStatus = async (id: string, status: "purchased" | "dismissed") => setState(await send<GuardianState>({ type: "update-wishlist", id, status }));
  return <main style={{ ...pageStyle, maxWidth: 900, padding: 28, margin: "auto" }}><small style={{ color: "#c9a7ef", fontWeight: 800, letterSpacing: ".12em" }}>SPENDEMON / ARCHIVIO</small><h1>Decisioni messe in quarantena</h1><section style={{ ...cardStyle, display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 14 }}><div><small>Evitati</small><strong style={{ display: "block", fontSize: 26 }}>{state.stats.avoidedCount}</strong></div><div><small>Rinviati</small><strong style={{ display: "block", fontSize: 26 }}>{state.stats.deferredCount}</strong></div><div><small>Override</small><strong style={{ display: "block", fontSize: 26 }}>{state.stats.overrideCount}</strong></div></section><h2>Wishlist in attesa</h2>{waiting.length ? waiting.map((item) => <article key={item.id} style={cardStyle}><strong>{item.productName || "Oggetto non identificato"}</strong><p>{new Date(item.unlockAt) > new Date() ? `Sigillo fino al ${new Date(item.unlockAt).toLocaleString("it-IT")}` : "Il sigillo è scaduto"}</p><div style={{ display: "flex", gap: 9, alignItems: "center", flexWrap: "wrap" }}><a style={{ color: "#d8b6ff" }} href={item.url} target="_blank" rel="noreferrer">Riapri prodotto</a><Button secondary onClick={() => void setStatus(item.id, "purchased")}>Segna acquistato</Button><Button secondary onClick={() => void setStatus(item.id, "dismissed")}>Non lo voglio più</Button></div></article>) : <p>Nessun oggetto in attesa. Per ora il carrello non ti possiede.</p>}<h2>Cronologia sintetica</h2>{state.attempts.slice(0, 20).map((attempt) => <p key={attempt.id} style={{ borderBottom: "1px solid #382450", paddingBottom: 9 }}>{new Date(attempt.timestamp).toLocaleString("it-IT")} — <strong>{attempt.action}</strong> {attempt.productName ? `· ${attempt.productName}` : ""}</p>)}</main>;
}
mount(Dashboard);
