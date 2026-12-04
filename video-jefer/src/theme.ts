// Fuente única de verdad: colores, fuentes, easings y springs.
import { Easing } from "remotion";
import { loadFont as loadDisplay } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadBody } from "@remotion/google-fonts/Roboto";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";

const display = loadDisplay("normal", {
  weights: ["500", "700"],
  subsets: ["latin", "latin-ext"],
});
const mono = loadMono("normal", {
  weights: ["500", "700"],
  subsets: ["latin", "latin-ext"],
});
const body = loadBody("normal", {
  weights: ["400", "500"],
  subsets: ["latin", "latin-ext"],
});

const serif = loadSerif("normal", { weights: ["600"], subsets: ["latin", "latin-ext"] });
loadSerif("italic", { weights: ["400"], subsets: ["latin", "latin-ext"] });

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

export const theme = {
  colors: {
    bg: "#0A0E17",
    bgAlt: "#121A2B",
    surface: "#18233A",
    brand: "#49689F", // azul del logo UiFCE
    primary: "#6E94DA", // azul del logo, más luminoso para fondo oscuro (color héroe)
    accent: "#3DD6F5", // cian tecnológico (no viene del logo)
    text: "#F4F7FB",
    textDim: "#93A1BD",
    line: "rgba(110, 148, 218, 0.22)",
    glow: "rgba(110, 148, 218, 0.45)",
  },
  fonts: {
    display: display.fontFamily,
    body: body.fontFamily,
    mono: mono.fontFamily,
    serif: serif.fontFamily, // tono académico
  },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
  },
  spring: {
    snappy: { damping: 14, stiffness: 160, mass: 0.6 },
    smooth: { damping: 20, stiffness: 90, mass: 1 },
    bouncy: { damping: 11, stiffness: 170, mass: 0.7 },
  },
} as const;

// Zona segura 9:16: el contenido crítico va entre estos Y.
export const SAFE = { top: 240, bottom: 1680 } as const;
