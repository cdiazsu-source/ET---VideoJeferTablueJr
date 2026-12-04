import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Entrada premium: opacidad + subida + escala. */
export const Entrance: React.FC<{
  delay?: number;
  from?: number;
  config?: { damping: number; stiffness: number; mass: number };
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ delay = 0, from = 40, config = theme.spring.smooth, style, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config });
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [from, 0])}px) scale(${interpolate(p, [0, 1], [0.94, 1])})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Salida rápida (10 frames) para un bloque que termina en `end` (frame local). */
export const Exit: React.FC<{ end: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  end,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const t = [end - 10, end - 1];
  const o = interpolate(frame, t, [1, 0], clamp);
  const y = interpolate(frame, t, [0, -36], { ...clamp, easing: theme.ease.in });
  const s = interpolate(frame, t, [1, 0.97], clamp);
  return <div style={{ opacity: o, transform: `translateY(${y}px) scale(${s})`, ...style }}>{children}</div>;
};

/** Texto palabra por palabra con stagger. */
export const WordReveal: React.FC<{
  text: string;
  delay?: number;
  per?: number;
  style?: React.CSSProperties;
  highlightLast?: boolean;
}> = ({ text, delay = 0, per = 3, style, highlightLast }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(" ");
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 28, ...style }}>
      {words.map((w, i) => {
        const p = spring({ frame: frame - delay - i * per, fps, config: theme.spring.snappy });
        const hl = highlightLast && i === words.length - 1;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: p,
              transform: `translateY(${interpolate(p, [0, 1], [60, 0])}px) scale(${interpolate(p, [0, 1], [1.12, 1])})`,
              color: hl ? theme.colors.primary : theme.colors.text,
              textShadow: hl ? `0 0 60px ${theme.colors.glow}` : undefined,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** Etiqueta estilo terminal con tipeo y cursor. */
export const TerminalTag: React.FC<{ text: string; delay?: number; size?: number; perChar?: number }> = ({
  text,
  delay = 0,
  size = 42,
  perChar = 1.1,
}) => {
  const frame = useCurrentFrame();
  const n = Math.floor(
    interpolate(frame - delay, [0, text.length * perChar], [0, text.length], { ...clamp, easing: theme.ease.out }),
  );
  const pop = interpolate(frame - delay, [0, 10], [0, 1], { ...clamp, easing: theme.ease.out });
  const cursor = Math.floor(frame / 8) % 2 === 0;
  return (
    <div
      style={{
        display: "inline-flex", alignItems: "center", padding: "18px 30px", borderRadius: 18,
        background: "rgba(10,14,23,0.82)", border: `1px solid ${theme.colors.line}`,
        fontFamily: theme.fonts.mono, fontWeight: 700, fontSize: size, color: theme.colors.accent,
        letterSpacing: 1, whiteSpace: "nowrap", opacity: pop, transform: `translateY(${interpolate(pop, [0, 1], [20, 0])}px)`,
        boxShadow: "0 20px 50px -20px rgba(0,0,0,0.7)",
      }}
    >
      <span>{text.slice(0, n)}</span>
      <span
        style={{
          display: "inline-block", width: size * 0.5, height: size * 0.95, marginLeft: 6,
          background: theme.colors.accent, opacity: cursor ? 0.95 : 0,
        }}
      />
    </div>
  );
};

/** Marco con estética de ventana de interfaz moderna. */
export const DeviceFrame: React.FC<{
  title: string;
  width: number;
  height: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ title, width, height, children, style }) => (
  <div
    style={{
      width, height, borderRadius: 40, overflow: "hidden", position: "relative",
      background: `linear-gradient(180deg, ${theme.colors.surface}, ${theme.colors.bgAlt})`,
      border: "1px solid rgba(255,255,255,0.09)",
      boxShadow: "0 60px 110px -30px rgba(0,0,0,0.75), 0 0 0 1px rgba(0,0,0,0.4)",
      ...style,
    }}
  >
    <div
      style={{
        height: 78, display: "flex", alignItems: "center", gap: 14, padding: "0 32px",
        background: "rgba(255,255,255,0.04)", borderBottom: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ width: 18, height: 18, borderRadius: 9, background: "rgba(255,255,255,0.22)" }} />
      ))}
      <div style={{ marginLeft: 16, fontFamily: theme.fonts.mono, fontSize: 26, color: theme.colors.textDim }}>
        {title}
      </div>
    </div>
    <div style={{ position: "absolute", top: 78, left: 0, right: 0, bottom: 0, padding: 44 }}>{children}</div>
  </div>
);
