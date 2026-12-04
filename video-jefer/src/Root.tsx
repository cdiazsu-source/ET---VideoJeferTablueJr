import React from "react";
import { Composition } from "remotion";
import { Jefer, TOTAL } from "./Jefer";
import { FPS, HEIGHT, WIDTH } from "./theme";

export const Root: React.FC = () => (
  <Composition id="Jefer" component={Jefer} durationInFrames={TOTAL} fps={FPS} width={WIDTH} height={HEIGHT} />
);
