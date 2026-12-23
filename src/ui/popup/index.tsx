import { useEffect, useState } from "react";
import { getCopy } from "../../shared/i18n";
import { covers, isExcluded } from "../../shared/settings";
import type { ExtensionSettings, GuardianState } from "../../shared/types";
import { Brand, Button, cardStyle, mount, pageStyle, send, Stat, theme } from "../shared";
import { useGuardianState } from "../useGuardianState";
import { webext } from "../../shared/webext";

function Popup() {
  const [state, setState] = useGuardianState();
  const [domain, setDomain] = useState<string>();
  const [contentActive, setContentActive] = useState<boolean>();
  useEffect(() => {
    void (async () => {
      const tabs = await webext.tabs.query({ active: true, currentWindow: true });
      const tab = tabs[0];
      setDomain(tab?.url && /^https?:/.test(tab.url) ? new URL(tab.url).hostname : undefined);
      if (!tab?.id) return setContentActive(false);
      try {
        const response = (await webext.tabs.sendMessage(tab.id, { type: "spendemon-ping" })) as {
          ready?: boolean;
        };
        setContentActive(Boolean(response?.ready));
      } catch {
        setContentActive(false);
      }
    })();
  }, []);
  if (!state) return <main style={{ ...pageStyle, padding: 18 }}>Spendemon is waking up…</main>;
  const { settings, stats } = state;
  const copy = getCopy(settings.language);
  const update = async (change: Partial<ExtensionSettings>) =>
    setState(await send<GuardianState>({ type: "update-settings", settings: change }));
  const sitePaused = Boolean(domain && isExcluded(settings, domain));
  const waiting = state.wishlist.filter((item) => item.status === "waiting").length;
  return (
    <main style={{ ...pageStyle, minHeight: 0, padding: 18 }}>
      <header>
        <Brand />
        <h1 style={{ margin: "10px 0 4px", fontSize: 22 }}>
          {settings.enabled ? copy.popup.watching : copy.popup.sleeping}
        </h1>
        <p style={{ color: theme.muted, margin: 0 }}>{copy.popup.description}</p>
      </header>

      <section style={{ ...cardStyle, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <Stat label={copy.popup.avoided} value={stats.avoidedCount} positive />
        <Stat label={copy.popup.quarantined} value={waiting} />
        <Stat label={copy.popup.deferred} value={stats.deferredCount} />
        <Stat label={copy.popup.overrides} value={stats.overrideCount} />
      </section>

      <section style={{ display: "grid", marginTop: 12 }}>
        <Button full onClick={() => void update({ enabled: !settings.enabled })}>
          {settings.enabled ? copy.popup.pause : copy.popup.resume}
        </Button>
      </section>

      {domain && (
        <section style={cardStyle}>
          <small style={{ color: theme.muted }}>{copy.popup.currentSite}</small>
          <p
            style={{
              margin: "3px 0 7px",
              fontWeight: 700,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {domain}
          </p>
          <p style={{ margin: "0 0 10px", color: contentActive ? theme.positive : theme.danger }}>
            {contentActive ? copy.popup.activeOnPage : copy.popup.notConnected}
          </p>
          <Button
            secondary
            full
            onClick={() =>
              void update({
                excludedDomains: sitePaused
                  ? settings.excludedDomains.filter((item) => !covers(item, domain))
                  : [...settings.excludedDomains, domain],
              })
            }
          >
            {sitePaused ? copy.popup.resumeSite : copy.popup.ignoreSite}
          </Button>
        </section>
      )}

      <footer style={{ display: "flex", gap: 16, marginTop: 16 }}>
        <a href="options.html" target="_blank" style={{ color: theme.accentSoft, fontWeight: 700 }}>
          {copy.popup.settings}
        </a>
        <a
          href="dashboard.html"
          target="_blank"
          style={{ color: theme.accentSoft, fontWeight: 700 }}
        >
          {copy.popup.archive} ({waiting})
        </a>
      </footer>
    </main>
  );
}
mount(Popup);
