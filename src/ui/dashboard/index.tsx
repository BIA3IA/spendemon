import { useMemo } from "react";
import { getCopy } from "../../shared/i18n";
import type { GuardianState, Language, PurchaseAttempt } from "../../shared/types";
import { Brand, Button, cardStyle, mount, pageStyle, send, Stat, theme } from "../shared";
import { useGuardianState } from "../useGuardianState";

const TREND_DAYS = 14;
const dayKey = (iso: string) => iso.slice(0, 10);

interface DayBucket {
  label: string;
  dateKey: string;
  avoided: number;
  deferred: number;
  continued: number;
}

function createDayBuckets(language: Language, now = new Date()): DayBucket[] {
  return Array.from({ length: TREND_DAYS }, (_, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() - (TREND_DAYS - 1 - index));

    return {
      label: date.toLocaleDateString(language === "en" ? "en-GB" : "it-IT", {
        day: "2-digit",
        month: "2-digit",
      }),
      dateKey: dayKey(date.toISOString()),
      avoided: 0,
      deferred: 0,
      continued: 0,
    };
  });
}

function buildTrend(attempts: PurchaseAttempt[], language: Language): DayBucket[] {
  const buckets = createDayBuckets(language);
  const bucketForDate = new Map(buckets.map((bucket) => [bucket.dateKey, bucket]));

  for (const attempt of attempts) {
    const bucket = bucketForDate.get(dayKey(attempt.timestamp));
    if (!bucket) continue;

    switch (attempt.action) {
      case "avoided":
        bucket.avoided++;
        break;
      case "deferred":
        bucket.deferred++;
        break;
      case "continued":
        bucket.continued++;
        break;
    }
  }

  return buckets;
}

interface TrendProps {
  attempts: PurchaseAttempt[];
  language: Language;
}

function Trend({ attempts, language }: TrendProps) {
  const days = useMemo(() => buildTrend(attempts, language), [attempts, language]);
  const localeCopy = getCopy(language);
  const copy = localeCopy.dashboard;
  const max = Math.max(1, ...days.map((d) => d.avoided + d.deferred + d.continued));
  return (
    <section style={cardStyle}>
      <h2 style={{ margin: "0 0 4px", fontSize: 18 }}>{copy.trendTitle}</h2>
      <p style={{ color: theme.muted, margin: "0 0 14px" }}>{copy.trendDescription}</p>
      <div
        style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 120 }}
        role="img"
        aria-label={copy.trendLabel}
      >
        {days.map((d, i) => {
          const seg = (n: number, color: string) =>
            n ? (
              <span
                title={`${n}`}
                style={{
                  display: "block",
                  height: `${(n / max) * 100}%`,
                  background: color,
                  borderRadius: 3,
                }}
              />
            ) : null;
          return (
            <div
              key={i}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                gap: 2,
                height: "100%",
              }}
              title={`${d.label}`}
            >
              {seg(d.continued, "#7a5296")}
              {seg(d.deferred, theme.accentSoft)}
              {seg(d.avoided, theme.positive)}
            </div>
          );
        })}
      </div>
      <div
        style={{
          display: "flex",
          gap: 16,
          marginTop: 12,
          flexWrap: "wrap",
          color: theme.muted,
          fontSize: 13,
        }}
      >
        <span>
          <span
            style={{
              display: "inline-block",
              width: 10,
              height: 10,
              borderRadius: 3,
              background: theme.positive,
              marginRight: 6,
            }}
          />
          {localeCopy.popup.avoided}
        </span>
        <span>
          <span
            style={{
              display: "inline-block",
              width: 10,
              height: 10,
              borderRadius: 3,
              background: theme.accentSoft,
              marginRight: 6,
            }}
          />
          {localeCopy.popup.deferred}
        </span>
        <span>
          <span
            style={{
              display: "inline-block",
              width: 10,
              height: 10,
              borderRadius: 3,
              background: "#7a5296",
              marginRight: 6,
            }}
          />
          {copy.actions.continued}
        </span>
      </div>
    </section>
  );
}

function Dashboard() {
  const [state, setState] = useGuardianState();
  if (!state) return <main style={{ ...pageStyle, padding: 28 }}>Loading archive…</main>;
  const copy = getCopy(state.settings.language);
  const waiting = state.wishlist.filter((item) => item.status === "waiting");
  const setStatus = async (id: string, status: "purchased" | "dismissed") =>
    setState(await send<GuardianState>({ type: "update-wishlist", id, status }));
  return (
    <main style={{ ...pageStyle, maxWidth: 900, padding: 28, margin: "auto" }}>
      <Brand subtitle={copy.dashboard.archive} />
      <h1 style={{ margin: "10px 0 0" }}>{copy.dashboard.title}</h1>

      <section
        style={{
          ...cardStyle,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))",
          gap: 16,
        }}
      >
        <Stat label={copy.popup.avoided} value={state.stats.avoidedCount} positive />
        <Stat label={copy.popup.deferred} value={state.stats.deferredCount} />
        <Stat label={copy.popup.quarantined} value={waiting.length} />
        <Stat label={copy.popup.overrides} value={state.stats.overrideCount} />
      </section>

      <Trend attempts={state.attempts} language={state.settings.language} />

      <h2 style={{ marginTop: 24 }}>{copy.dashboard.waitingTitle}</h2>
      {waiting.length ? (
        waiting.map((item) => {
          const unlocked = new Date(item.unlockAt) <= new Date();
          return (
            <article key={item.id} style={cardStyle}>
              <strong style={{ fontSize: 16 }}>
                {item.productName || copy.dashboard.unidentifiedItem}
              </strong>
              <p style={{ color: unlocked ? theme.positive : theme.muted, margin: "6px 0 10px" }}>
                {unlocked
                  ? copy.dashboard.unlocked
                  : `${copy.dashboard.unlockedUntil} ${new Date(item.unlockAt).toLocaleString(state.settings.language === "en" ? "en-GB" : "it-IT")}`}
              </p>
              <div style={{ display: "flex", gap: 9, alignItems: "center", flexWrap: "wrap" }}>
                <a
                  style={{ color: theme.accentSoft, fontWeight: 700 }}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {copy.dashboard.openProduct}
                </a>
                <Button secondary onClick={() => void setStatus(item.id, "purchased")}>
                  {copy.dashboard.markPurchased}
                </Button>
                <Button secondary onClick={() => void setStatus(item.id, "dismissed")}>
                  {copy.dashboard.dismiss}
                </Button>
              </div>
            </article>
          );
        })
      ) : (
        <p style={{ color: theme.muted }}>{copy.dashboard.noWaiting}</p>
      )}

      <h2 style={{ marginTop: 24 }}>{copy.dashboard.historyTitle}</h2>
      {state.attempts.length ? (
        state.attempts.slice(0, 25).map((attempt) => (
          <p
            key={attempt.id}
            style={{
              borderBottom: `1px solid ${theme.border}`,
              padding: "9px 0",
              margin: 0,
              color: theme.muted,
            }}
          >
            {new Date(attempt.timestamp).toLocaleString(
              state.settings.language === "en" ? "en-GB" : "it-IT",
            )}{" "}
            ·{" "}
            <strong style={{ color: theme.text }}>{copy.dashboard.actions[attempt.action]}</strong>
            {attempt.productName ? ` · ${attempt.productName}` : ""}
          </p>
        ))
      ) : (
        <p style={{ color: theme.muted }}>{copy.dashboard.noHistory}</p>
      )}
    </main>
  );
}
mount(Dashboard);
