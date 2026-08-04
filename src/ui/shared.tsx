import type { CSSProperties, ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { webext } from "../shared/webext";

export const theme = {
  bg: "#0e0618",
  panel: "#1a0d29",
  panelSoft: "#160a26",
  border: "#3a2456",
  borderBright: "#62438c",
  text: "#f4ecff",
  muted: "#c6abe4",
  accent: "#8d43db",
  accentSoft: "#ae79ff",
  positive: "#9be8b0",
  danger: "#ff9ac9",
};

export const pageStyle: CSSProperties = {
  minWidth: 330,
  margin: 0,
  minHeight: "100vh",
  background: `radial-gradient(120% 80% at 50% -10%, #1d0f33 0%, ${theme.bg} 60%)`,
  color: theme.text,
  fontFamily: "system-ui, sans-serif",
  fontSize: 15,
  lineHeight: 1.5,
};
export const cardStyle: CSSProperties = {
  border: `1px solid ${theme.border}`,
  borderRadius: 16,
  background: theme.panel,
  padding: 16,
  marginTop: 12,
  boxShadow: "0 10px 30px rgba(0,0,0,.35)",
};

interface EyesProps {
  size?: number;
}

export function Eyes({ size = 22 }: EyesProps) {
  const width = size;
  const height = size * 0.78;
  const eye: CSSProperties = {
    position: "relative",
    width,
    height,
    border: "2px solid #d5a5ff",
    borderRadius: "50% 50% 46% 46%",
    background: "#2b0d44",
    boxShadow: "0 0 12px #a94dff",
  };
  const pupil: CSSProperties = {
    position: "absolute",
    left: width * 0.25,
    top: height * 0.15,
    width: width * 0.36,
    height: height * 0.62,
    borderRadius: "50%",
    background: "#f2c7ff",
    boxShadow: "0 0 7px #fff",
  };
  return (
    <span aria-hidden="true" style={{ display: "inline-flex", gap: width * 0.5 }}>
      <span style={eye}>
        <span style={pupil} />
      </span>
      <span style={eye}>
        <span style={pupil} />
      </span>
    </span>
  );
}

interface BrandProps {
  subtitle?: string;
}

export function Brand({ subtitle }: BrandProps) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
      <Eyes size={20} />
      <small style={{ color: theme.accentSoft, fontWeight: 800, letterSpacing: ".14em" }}>
        SPENDEMON{subtitle ? ` / ${subtitle}` : ""}
      </small>
    </div>
  );
}

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  secondary?: boolean;
  danger?: boolean;
  disabled?: boolean;
  full?: boolean;
}

export function Button({
  children,
  onClick,
  secondary = false,
  danger = false,
  disabled = false,
  full = false,
}: ButtonProps) {
  const bg = disabled
    ? "#2a1a3d"
    : danger
      ? "transparent"
      : secondary
        ? "transparent"
        : theme.accent;
  const bc = danger ? theme.danger : theme.accentSoft;
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      style={{
        border: `1px solid ${bc}`,
        borderRadius: 10,
        padding: "10px 13px",
        color: danger ? theme.danger : "#fff",
        background: bg,
        font: "inherit",
        fontWeight: 700,
        cursor: disabled ? "not-allowed" : "pointer",
        width: full ? "100%" : undefined,
        transition: "transform .12s ease, background .12s ease",
        opacity: disabled ? 0.6 : 1,
      }}
    >
      {children}
    </button>
  );
}

interface ToggleProps {
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
}

export function Toggle({ checked, onChange, children }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 11,
        border: 0,
        padding: 0,
        background: "transparent",
        color: theme.text,
        font: "inherit",
        cursor: "pointer",
        textAlign: "left",
        width: "100%",
      }}
    >
      <span
        aria-hidden="true"
        style={{
          display: "inline-flex",
          flex: "0 0 auto",
          alignItems: "center",
          width: 40,
          height: 23,
          padding: 2,
          borderRadius: 99,
          background: checked ? theme.accent : "#2a1a3d",
          boxShadow: checked ? "0 0 12px rgba(174,121,255,.55)" : "inset 0 0 0 1px #4a3268",
          transition: "background .16s ease",
        }}
      >
        <span
          style={{
            width: 19,
            height: 19,
            borderRadius: "50%",
            background: "#fff",
            transform: `translateX(${checked ? 17 : 0}px)`,
            transition: "transform .16s ease",
            boxShadow: "0 1px 4px #100719",
          }}
        />
      </span>
      <span>{children}</span>
    </button>
  );
}

interface StatProps {
  label: string;
  value: ReactNode;
  positive?: boolean;
}

export function Stat({ label, value, positive = false }: StatProps) {
  return (
    <div>
      <small style={{ color: theme.muted }}>{label}</small>
      <strong
        style={{
          display: "block",
          fontSize: 28,
          marginTop: 2,
          color: positive ? theme.positive : theme.text,
        }}
      >
        {value}
      </strong>
    </div>
  );
}

export function mount(AppComponent: () => ReactNode): void {
  const element = document.getElementById("root");
  if (element) createRoot(element).render(<AppComponent />);
}
export const send = <T,>(message: unknown): Promise<T> =>
  webext.runtime.sendMessage(message) as Promise<T>;
