import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

export const BgMesh: React.FC = () => {
  const frame = useCurrentFrame();
  const d1 = Math.sin(frame / 55) * 60;
  const d2 = Math.cos(frame / 70) * 50;
  return (
    <AbsoluteFill style={{ background: theme.colors.bg }}>
      <div
        style={{
          position: "absolute", width: 1400, height: 1400, borderRadius: "50%",
          top: -500, left: -350 + d1, filter: "blur(50px)",
          background: `radial-gradient(circle, ${theme.colors.brand}66, transparent 62%)`,
        }}
      />
      <div
        style={{
          position: "absolute", width: 1100, height: 1100, borderRadius: "50%",
          bottom: -450, right: -300 - d2, filter: "blur(70px)",
          background: `radial-gradient(circle, ${theme.colors.accent}26, transparent 65%)`,
        }}
      />
    </AbsoluteFill>
  );
};

export const Grade: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill
      style={{ backgroundColor: theme.colors.primary, mixBlendMode: "soft-light", opacity: 0.18 }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, rgba(0,0,0,0.18), transparent 28%, transparent 72%, rgba(0,0,0,0.28))",
      }}
    />
  </AbsoluteFill>
);

export const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none", backgroundImage: noise, backgroundSize: "220px",
        backgroundPosition: `${(frame * 7) % 220}px ${(frame * 13) % 220}px`,
        opacity: 0.06, mixBlendMode: "overlay",
      }}
    />
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: "radial-gradient(ellipse at center, transparent 52%, rgba(0,0,0,0.38) 100%)",
    }}
  />
);

/** Capas superiores obligatorias: grade + grano + viñeta. */
export const Finish: React.FC = () => (
  <>
    <Grade />
    <Grain />
    <Vignette />
  </>
);

/** Grilla sutil con desplazamiento lento. */
export const GridBackground: React.FC<{ opacity?: number; size?: number }> = ({
  opacity = 0.5,
  size = 90,
}) => {
  const frame = useCurrentFrame();
  const off = (frame * 0.6) % size;
  return (
    <AbsoluteFill
      style={{
        opacity,
        backgroundImage: `linear-gradient(${theme.colors.line} 1px, transparent 1px), linear-gradient(90deg, ${theme.colors.line} 1px, transparent 1px)`,
        backgroundSize: `${size}px ${size}px`,
        backgroundPosition: `${off}px ${off}px`,
        maskImage: "radial-gradient(ellipse at center, black 30%, transparent 78%)",
        WebkitMaskImage: "radial-gradient(ellipse at center, black 30%, transparent 78%)",
      }}
    />
  );
};

/** Partículas deterministas que flotan hacia arriba. */
export const Particles: React.FC<{ count?: number }> = ({ count = 46 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const speed = 0.25 + random(`s${i}`) * 0.7;
        const size = 3 + random(`z${i}`) * 7;
        const x = random(`x${i}`) * width + Math.sin(frame / (40 + i)) * 18;
        const y = (random(`y${i}`) * height - frame * speed * 2 + height * 4) % height;
        const tw = 0.25 + 0.55 * Math.abs(Math.sin(frame / (20 + (i % 9) * 4) + i));
        const hot = i % 7 === 0;
        return (
          <div
            key={i}
            style={{
              position: "absolute", left: x, top: y, width: size, height: size,
              borderRadius: "50%",
              background: hot ? theme.colors.accent : theme.colors.primary,
              opacity: tw * interpolate(y, [0, 200, height - 200, height], [0, 1, 1, 0]),
              boxShadow: hot ? `0 0 14px ${theme.colors.accent}` : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
