import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Entrance } from "./Ui";
import { theme } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Barra de color que barre la pantalla al inicio de cada beat (wipe de ritmo). */
export const SweepWipe: React.FC = () => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [0, 11], [-110, 110], { ...clamp, easing: theme.ease.inOut });
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute", top: 0, bottom: 0, width: "60%", left: `${x - 30}%`,
          background: `linear-gradient(90deg, transparent, ${theme.colors.primary}, transparent)`,
          opacity: 0.55, transform: "skewX(-14deg)",
        }}
      />
    </AbsoluteFill>
  );
};

export const Center: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap = 10 }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap, textAlign: "center" }}>{children}</div>
  </AbsoluteFill>
);

export const Label: React.FC<{ text: string; size?: number; delay?: number; color?: string }> = ({
  text,
  size = 64,
  delay = 8,
  color = theme.colors.text,
}) => (
  <Entrance delay={delay} from={50}>
    <div style={{ fontFamily: theme.fonts.display, fontWeight: 700, fontSize: size, letterSpacing: "-0.02em", color, lineHeight: 1.1 }}>
      {text}
    </div>
  </Entrance>
);

/** Número gigante que cuenta de 0 a `value` con rebote y brillo. */
export const BigNumber: React.FC<{ value: number; size?: number }> = ({ value, size = 420 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 2, fps, config: { damping: 30, stiffness: 70, mass: 1 } });
  const pop = spring({ frame: frame - 2, fps, config: theme.spring.bouncy });
  return (
    <div
      style={{
        fontFamily: theme.fonts.display, fontWeight: 700, fontSize: size, lineHeight: 0.95, letterSpacing: "-0.05em",
        fontVariantNumeric: "tabular-nums", color: theme.colors.primary,
        textShadow: `0 0 90px ${theme.colors.glow}, 0 0 180px rgba(110,148,218,0.25)`,
        transform: `scale(${interpolate(pop, [0, 1], [0.7, 1])})`, opacity: pop,
      }}
    >
      {Math.round(p * value)}
    </div>
  );
};
