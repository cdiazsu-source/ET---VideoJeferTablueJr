import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { theme } from "../theme";

// Banner institucional (PNG 2000 px, ~1.85x sobre el ancho del video: se ve nítido).
export const BANNER_H = 104;

export const Banner: React.FC = () => {
  const frame = useCurrentFrame();
  const y = interpolate(frame, [0, 18], [BANNER_H, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: theme.ease.out,
  });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: BANNER_H, overflow: "hidden" }}>
      <Img
        src={staticFile("logos/banner-institucional.png")}
        style={{ width: 1080, height: BANNER_H, display: "block", transform: `translateY(${y}px)` }}
      />
    </div>
  );
};
