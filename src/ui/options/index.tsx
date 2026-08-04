import { useState } from "react";
import { getCopy } from "../../shared/i18n";
import type { ExtensionSettings, GuardianState } from "../../shared/types";
import { Brand, Button, cardStyle, mount, pageStyle, send, Stat, theme, Toggle } from "../shared";
import { useGuardianState } from "../useGuardianState";

function Options() {
  const [state, setState] = useGuardianState();
  const [saved, setSaved] = useState(false);
  if (!state) return <main style={{ ...pageStyle, padding: 28 }}>Loading…</main>;
  const settings = state.settings;
  const copy = getCopy(settings.language);
  const change = (next: Partial<ExtensionSettings>) => {
    setState({ ...state, settings: { ...settings, ...next } });
    setSaved(false);
  };
  const save = async () => {
    setState(await send<GuardianState>({ type: "update-settings", settings: state.settings }));
    setSaved(true);
  };
  const resetProgress = async () => {
    if (confirm(copy.options.confirmReset))
      setState(await send<GuardianState>({ type: "reset-progress" }));
  };
  const input: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    borderRadius: 9,
    padding: 10,
    border: `1px solid ${theme.borderBright}`,
    background: "#0d0715",
    color: "white",
    font: "inherit",
  };
  const h2: React.CSSProperties = { margin: "0 0 4px", fontSize: 18 };
  const note: React.CSSProperties = { color: theme.muted, margin: "0 0 12px" };
  return (
    <main style={{ ...pageStyle, maxWidth: 640, padding: 28, margin: "auto" }}>
      <Brand subtitle={copy.options.localConfiguration} />
      <h1 style={{ margin: "10px 0 4px" }}>{copy.options.title}</h1>
      <p style={note}>{copy.options.privacyNote}</p>

      <section style={cardStyle}>
        <h2 style={h2}>{copy.options.pauseTitle}</h2>
        <p style={note}>{copy.options.pauseDescription}</p>
        <label style={{ display: "block" }}>
          {copy.languageLabel}
          <select
            value={settings.language}
            onChange={(event) => change({ language: event.target.value === "it" ? "it" : "en" })}
            style={input}
          >
            <option value="en">{copy.languageNames.en}</option>
            <option value="it">{copy.languageNames.it}</option>
          </select>
        </label>
        <label style={{ display: "block" }}>
          {copy.options.delayLabel}
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={settings.defaultDelaySeconds}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, "");
              change({ defaultDelaySeconds: value ? Math.min(3600, Number(value)) : 0 });
            }}
            style={input}
          />
        </label>
        <p style={{ ...note, margin: "8px 0 0" }}>{copy.options.delayNote}</p>
      </section>

      <section style={cardStyle}>
        <h2 style={h2}>{copy.options.appearanceTitle}</h2>
        <div style={{ display: "grid", gap: 12, marginTop: 8 }}>
          <Toggle
            checked={settings.enableMascot}
            onChange={() => change({ enableMascot: !settings.enableMascot })}
          >
            {copy.options.mascot}
          </Toggle>
          <Toggle
            checked={settings.enableAnimations}
            onChange={() => change({ enableAnimations: !settings.enableAnimations })}
          >
            {copy.options.animations}
          </Toggle>
          <Toggle
            checked={settings.reducedMotion}
            onChange={() => change({ reducedMotion: !settings.reducedMotion })}
          >
            {copy.options.reducedMotion}
          </Toggle>
        </div>
      </section>

      <section style={cardStyle}>
        <h2 style={h2}>{copy.options.ignoredSitesTitle}</h2>
        {settings.excludedDomains.length ? (
          <ul style={{ listStyle: "none", padding: 0, margin: "6px 0 0", display: "grid", gap: 8 }}>
            {settings.excludedDomains.map((domain) => (
              <li
                key={domain}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 10,
                  padding: "8px 12px",
                  border: `1px solid ${theme.border}`,
                  borderRadius: 10,
                  background: theme.panelSoft,
                }}
              >
                <span
                  style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                >
                  {domain}
                </span>
                <Button
                  secondary
                  onClick={() =>
                    change({
                      excludedDomains: settings.excludedDomains.filter((d) => d !== domain),
                    })
                  }
                >
                  {copy.options.reactivate}
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p style={note}>{copy.options.noIgnoredSites}</p>
        )}
      </section>

      <section style={cardStyle}>
        <h2 style={h2}>{copy.options.statisticsTitle}</h2>
        <div style={{ display: "flex", gap: 26, margin: "10px 0 14px", flexWrap: "wrap" }}>
          <Stat label={copy.popup.avoided} value={state.stats.avoidedCount} positive />
          <Stat label={copy.popup.deferred} value={state.stats.deferredCount} />
          <Stat label={copy.popup.overrides} value={state.stats.overrideCount} />
        </div>
        <Button secondary onClick={() => void resetProgress()}>
          {copy.options.resetProgress}
        </Button>
        <p style={{ ...note, margin: "10px 0 0" }}>{copy.options.resetNote}</p>
      </section>

      <section
        style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap", alignItems: "center" }}
      >
        <Button onClick={() => void save()}>{copy.options.save}</Button>
        <Button
          danger
          onClick={() => {
            if (confirm(copy.options.confirmDelete))
              void send({ type: "delete-all-data" }).then(() => location.reload());
          }}
        >
          {copy.options.deleteData}
        </Button>
        {saved && <span style={{ color: theme.positive }}>{copy.options.saved}</span>}
      </section>
    </main>
  );
}
mount(Options);
