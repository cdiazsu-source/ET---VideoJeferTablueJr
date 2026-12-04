import React from "react";
import { AbsoluteFill, Img, interpolate, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Foto con Ken Burns (zoom lento + paneo). Ocupa todo su contenedor con object-fit: cover. */
export const Photo: React.FC<{
  src: string;
  pos?: string;
  zoomFrom?: number;
  zoomTo?: number;
  panX?: number;
}> = ({ src, pos = "50% 50%", zoomFrom = 1, zoomTo = 1.1, panX = 0 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = [0, Math.max(1, durationInFrames)];
  const scale = interpolate(frame, t, [zoomFrom, zoomTo], { ...clamp, easing: theme.ease.inOut });
  const x = interpolate(frame, t, [0, panX], { ...clamp, easing: theme.ease.inOut });
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%", height: "100%", objectFit: "cover", objectPosition: pos,
          transform: `scale(${scale}) translateX(${x}px)`,
        }}
      />
    </div>
  );
};

/** Clip de video sin audio, recortado a vertical con paneo horizontal (object-position). */
export const Clip: React.FC<{
  src: string;
  trimBefore?: number;
  posFrom?: number;
  posTo?: number;
  zoomTo?: number;
}> = ({ src, trimBefore = 0, posFrom = 30, posTo = 70, zoomTo = 1.08 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = [0, Math.max(1, durationInFrames)];
  const pos = interpolate(frame, t, [posFrom, posTo], { ...clamp, easing: theme.ease.inOut });
  const scale = interpolate(frame, t, [1, zoomTo], { ...clamp, easing: theme.ease.inOut });
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <OffthreadVideo
        src={staticFile(src)}
        trimBefore={trimBefore}
        muted
        style={{
          width: "100%", height: "100%", objectFit: "cover", objectPosition: `${pos}% 50%`,
          transform: `scale(${scale})`,
        }}
      />
    </div>
  );
};

/** Marco redondeado con sombra para fotos/clips (estética de interfaz). */
export const MediaCard: React.FC<{
  width: number;
  height: number;
  radius?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ width, height, radius = 36, children, style }) => (
  <div
    style={{
      position: "relative", width, height, borderRadius: radius, overflow: "hidden",
      border: "1px solid rgba(255,255,255,0.12)",
      boxShadow: "0 60px 110px -30px rgba(0,0,0,0.8), 0 0 0 1px rgba(0,0,0,0.4)",
      background: theme.colors.bgAlt,
      ...style,
    }}
  >
    {children}
  </div>
);

/** Chip pequeño tipo terminal para aclarar el origen de una foto. */
export const Chip: React.FC<{ text: string; style?: React.CSSProperties }> = ({ text, style }) => (
  <div
    style={{
      position: "absolute", left: 22, bottom: 22, padding: "10px 20px", borderRadius: 12,
      fontFamily: theme.fonts.mono, fontWeight: 700, fontSize: 24, color: theme.colors.accent,
      background: "rgba(10,14,23,0.82)", border: `1px solid ${theme.colors.line}`, ...style,
    }}
  >
    {text}
  </div>
);

export const DarkOverlay: React.FC<{ strength?: number }> = ({ strength = 0.6 }) => (
  <AbsoluteFill
    style={{
      background: `linear-gradient(180deg, rgba(6,9,16,${strength}), rgba(6,9,16,${strength - 0.14}) 50%, rgba(6,9,16,${strength + 0.04}))`,
    }}
  />
);
