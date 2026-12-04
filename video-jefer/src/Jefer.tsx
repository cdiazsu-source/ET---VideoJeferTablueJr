import React from "react";
import {
  AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { theme } from "./theme";
import { Banner } from "./components/Banner";
import { BgMesh, Grain, Vignette } from "./components/Layers";
import { Entrance, TerminalTag } from "./components/Ui";

// ───────── Línea de tiempo (frames @30fps) ─────────
// Clips (secuencias 1080x1920 @30fps): a = 175530 · b = 175536 · c = 175645 · d = 175743
export const T = {
  cort: { from: 0, d: 140 },
  hook: { from: 110, d: 107 }, // b  ¿Sabías que…?
  que: { from: 217, d: 282 }, // c  Qué es Tableau
  insc: { from: 499, d: 400 }, // d  Invitación
  cta: { from: 884, d: 90 },
  blTitle: { from: 974, d: 45 },
  b1: { from: 1019, d: 66 }, // a  "No te preocupes"
  b2: { from: 1085, d: 80 }, // c  "¿Ves? … Sí."
} as const;
export const TOTAL = 1165;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ───────── Piezas ─────────
const Fade: React.FC<{ inFrames?: number; outAt?: number; outFrames?: number; children: React.ReactNode }> = ({ inFrames = 0, outAt, outFrames = 15, children }) => {
  const f = useCurrentFrame();
  const a = inFrames ? interpolate(f, [0, inFrames], [0, 1], clamp) : 1;
  const b = outAt === undefined ? 1 : interpolate(f, [outAt, outAt + outFrames], [1, 0], clamp);
  return <AbsoluteFill style={{ opacity: a * b }}>{children}</AbsoluteFill>;
};

const Flash: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 50%, ${theme.colors.primary}, ${theme.colors.brand})`,
        opacity: interpolate(f, [0, 10], [0.85, 0], clamp), mixBlendMode: "screen", pointerEvents: "none",
      }}
    />
  );
};

type Page = { text: string; hl?: string };
/** Subtítulos por páginas; los tiempos se reparten por nº de caracteres dentro de [t0, t1] (segundos). */
const Subs: React.FC<{ pages: Page[]; t0: number; t1: number; bottom?: number }> = ({ pages, t0, t1, bottom = 330 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = pages.reduce((a, p) => a + p.text.length, 0);
  let acc = 0;
  const spans = pages.map((p) => {
    const s = t0 + ((t1 - t0) * acc) / total;
    acc += p.text.length;
    return { p, s: s * fps, e: (t0 + ((t1 - t0) * acc) / total) * fps };
  });
  const cur = spans.find((x) => f >= x.s && f < x.e);
  if (!cur) return null;
  const k = spring({ frame: f - cur.s, fps, config: theme.spring.snappy });
  const words = cur.p.text.split(" ");
  return (
    <div style={{ position: "absolute", left: 60, right: 60, bottom, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 22, rowGap: 4,
          transform: `scale(${interpolate(k, [0, 1], [0.9, 1])}) translateY(${interpolate(k, [0, 1], [24, 0])}px)`, opacity: k,
          fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 92, lineHeight: 1.08, textAlign: "center",
          textShadow: "0 6px 30px rgba(0,0,0,0.85), 0 0 3px rgba(0,0,0,0.9)",
        }}
      >
        {words.map((w, i) => {
          const hl = cur.p.hl && w.toLowerCase().replace(/[^a-záéíóúñ]/g, "") === cur.p.hl.toLowerCase();
          return (
            <span key={i} style={{ color: hl ? theme.colors.primary : theme.colors.text, textShadow: hl ? `0 0 50px ${theme.colors.glow}, 0 6px 30px rgba(0,0,0,.85)` : undefined }}>
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** Clip vertical (secuencia de imágenes, cuadro exacto) con zoom lento, degradado y audio original. */
const NFRAMES: Record<string, number> = { a: 63, b: 195, c: 373, d: 462 };
const Clip: React.FC<{ name: string; from?: number; to?: number; zoom?: number; children?: React.ReactNode }> = ({
  name, from = 0, to, zoom = 0.06, children,
}) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const idx = Math.min(from + f, NFRAMES[name] - 1) + 1;
  const s = 1 + interpolate(f, [0, durationInFrames], [0, zoom], clamp);
  return (
    <AbsoluteFill style={{ background: theme.colors.bg }}>
      <AbsoluteFill style={{ transform: `scale(${s})` }}>
        <Img src={staticFile(`seq/${name}/${String(idx).padStart(4, "0")}.jpg`)} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
      </AbsoluteFill>
      <Audio src={staticFile(`vo/${name}.wav`)} startFrom={from} endAt={to ?? NFRAMES[name]} volume={1} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,14,23,.35) 0%, transparent 22%, transparent 52%, rgba(10,14,23,.82) 100%)" }} />
      {children}
      <Flash />
    </AbsoluteFill>
  );
};

const TagTop: React.FC<{ text: string; delay?: number }> = ({ text, delay = 4 }) => (
  <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <TerminalTag text={text} delay={delay} />
  </div>
);

const TICKS = [14, 21, 27, 32, 36, 40, 44, 48, 52, 57, 63, 70, 79, 91];
const Cortinilla: React.FC = () => {
  const f = useCurrentFrame();
  const idx = Math.min(f, 149);
  return (
    <AbsoluteFill style={{ opacity: interpolate(f, [110, 139], [1, 0], clamp) }}>
      <BgMesh />
      <div style={{ position: "absolute", top: 656, left: 0 }}>
        <Img src={staticFile(`ruleta/element-${String(idx).padStart(3, "0")}.png`)} style={{ width: 1080, height: 608, display: "block" }} />
      </div>
      <Sequence from={0}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.25} /></Sequence>
      {TICKS.map((k, i) => (
        <Sequence key={k} from={k} durationInFrames={6}><Audio src={staticFile("sfx/tick.wav")} volume={Math.max(0.12, 0.4 - i * 0.015)} /></Sequence>
      ))}
      <Sequence from={102}><Audio src={staticFile("sfx/shimmer.wav")} volume={0.3} /></Sequence>
      <Sequence from={105}><Audio src={staticFile("sfx/pop.wav")} volume={0.15} /></Sequence>
      <Grain /><Vignette />
    </AbsoluteFill>
  );
};

// b: voz 3,10–5,06 s → el clip arranca en el cuadro 88 (2,93 s)
const Gancho = () => (
  <Clip name="b" from={88}>
    <TagTop text="> APOYOS_ACADEMICOS" />
    <Subs pages={[{ text: "¿Sabías que estamos dando" }, { text: "apoyos académicos" }, { text: "de TABLEAU?", hl: "TABLEAU" }]} t0={0.17} t1={2.1} />
  </Clip>
);

// c: voz 2,22–11,28 s → arranca en el cuadro 63 (2,10 s)
const Que = () => (
  <Clip name="c" from={63} zoom={0.03}>
    <TagTop text="> ¿QUE_ES_TABLEAU?" />
    <Subs pages={[{ text: "Tableau es una herramienta", hl: "Tableau" }, { text: "líder en inteligencia de negocios" }]} t0={0.12} t1={2.46} />
    <Subs pages={[{ text: "para hacer dashboards" }, { text: "de forma intuitiva," }, { text: "arrastrando y soltando los datos" }]} t0={2.46} t1={5.82} />
    <Subs pages={[{ text: "Esto ayuda a contar historias" }, { text: "importantes para el análisis de datos" }]} t0={6.06} t1={9.18} />
  </Clip>
);

// d: voz 0,86–14,28 s → arranca en el cuadro 40 (1,33 s, después del "Sí,")
const Invitacion = () => (
  <Clip name="d" from={40} zoom={0.04}>
    <TagTop text="> INVITACION" />
    <Subs pages={[{ text: "La idea es que profesores" }, { text: "y administrativos" }]} t0={0.1} t1={1.51} />
    <Subs pages={[{ text: "pidan los apoyos académicos" }, { text: "para fortalecer esta herramienta" }]} t0={1.51} t1={4.09} />
    <Subs pages={[{ text: "tanto para ustedes" }, { text: "como para sus estudiantes" }]} t0={4.09} t1={5.81} />
    <Subs pages={[{ text: "Los esperamos en el aplicativo" }, { text: "de apoyos académicos" }, { text: "de la Unidad de Informática" }, { text: "de la Facultad de Ciencias Económicas" }]} t0={6.17} t1={11.43} />
    <Subs pages={[{ text: "¡Los esperamos!", hl: "esperamos" }]} t0={11.6} t1={12.9} />
  </Clip>
);

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const masc = spring({ frame: f - 30, fps, config: theme.spring.bouncy });
  return (
    <AbsoluteFill>
      <BgMesh />
      <div style={{ position: "absolute", top: 360, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Entrance delay={2}><Img src={staticFile("logos/cursos-libres.png")} style={{ width: 900 }} /></Entrance>
      </div>
      <div style={{ position: "absolute", top: 700, left: 60, right: 60, textAlign: "center", fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 104, lineHeight: 1.05, color: theme.colors.text }}>
        <Entrance delay={10}>Apoyos académicos<br />de <span style={{ color: theme.colors.primary }}>Tableau</span></Entrance>
      </div>
      <div style={{ position: "absolute", top: 1130, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        <TerminalTag text="> fce.unal.edu.co/unidad-de-informatica" delay={26} size={34} />
        <TerminalTag text="> uniic_bog@unal.edu.co" delay={34} size={34} />
      </div>
      <div style={{ position: "absolute", right: 40, bottom: 130, width: 300, opacity: masc, transform: `translateY(${interpolate(masc, [0, 1], [80, 0])}px)` }}>
        <Img src={staticFile("mascota/saludo.png")} style={{ width: 300 }} />
      </div>
      <Grain /><Vignette /><Flash />
    </AbsoluteFill>
  );
};

const BlooperTitle: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = spring({ frame: f, fps, config: theme.spring.bouncy });
  return (
    <AbsoluteFill>
      <BgMesh />
      <div style={{ position: "absolute", top: 780, left: 0, right: 0, textAlign: "center", fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 170, color: theme.colors.text, transform: `scale(${interpolate(k, [0, 1], [0.6, 1])}) rotate(${interpolate(k, [0, 1], [-6, -3])}deg)`, opacity: k, textShadow: `0 0 60px ${theme.colors.glow}` }}>
        BLOOPERS
      </div>
      <div style={{ position: "absolute", top: 1040, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <TerminalTag text="> LO_QUE_NO_SALIO_BIEN" delay={8} size={36} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1200, display: "flex", justifyContent: "center", opacity: k, transform: `translateY(${interpolate(k, [0, 1], [60, 0])}px)` }}>
        <Img src={staticFile("mascota/reposo.png")} style={{ width: 380 }} />
      </div>
      <Grain /><Vignette /><Flash />
    </AbsoluteFill>
  );
};

const Blooper: React.FC<{ name: string; take: number; sub: string; from?: number; to?: number; laughAt?: number }> = ({ name, take, sub, from, to, laughAt = 25 }) => {
  const f = useCurrentFrame();
  const blink = Math.floor(f / 15) % 2 === 0;
  return (
    <Clip name={name} from={from} to={to} zoom={0.02}>
      <Sequence from={laughAt}>
        <Audio src={staticFile("audio/risas.wav")} volume={0.55} />
      </Sequence>
      <div style={{ position: "absolute", top: 250, left: 60, display: "flex", alignItems: "center", gap: 14, padding: "14px 26px", borderRadius: 16, background: "rgba(10,14,23,.82)", border: `1px solid ${theme.colors.line}`, fontFamily: theme.fonts.mono, fontWeight: 700, fontSize: 38, color: theme.colors.text }}>
        <span style={{ width: 22, height: 22, borderRadius: "50%", background: "#ff3b4e", opacity: blink ? 1 : 0.2 }} />
        REC · TOMA {take}
      </div>
      <div style={{ position: "absolute", top: 250, right: 60 }}>
        <TerminalTag text="[risas]" delay={20} size={34} />
      </div>
      <Subs pages={[{ text: sub }]} t0={0.2} t1={2.5} />
    </Clip>
  );
};

// ───────── Composición ─────────
export const Jefer: React.FC = () => (
  <AbsoluteFill style={{ background: theme.colors.bg }}>
    <Sequence from={T.hook.from} durationInFrames={T.hook.d}><Gancho /></Sequence>
    <Sequence from={T.cort.from} durationInFrames={T.cort.d}><Cortinilla /></Sequence>
    <Sequence from={T.que.from} durationInFrames={T.que.d}><Que /></Sequence>
    <Sequence from={T.insc.from} durationInFrames={T.insc.d}><Fade outAt={T.insc.d - 15} outFrames={14}><Invitacion /></Fade></Sequence>
    <Sequence from={T.cta.from} durationInFrames={T.cta.d}><Fade inFrames={15}><Cta /></Fade></Sequence>
    <Sequence from={T.blTitle.from} durationInFrames={T.blTitle.d}><BlooperTitle /></Sequence>
    <Sequence from={T.b1.from} durationInFrames={T.b1.d}>
      <Blooper name="a" take={1} sub="No te preocupes, no te preocupes" />
    </Sequence>
    <Sequence from={T.b2.from} durationInFrames={T.b2.d}>
      <Blooper name="c" take={2} to={75} sub="¿Ves? … Sí." />
    </Sequence>
    <Sequence from={T.b1.from - 3}><Audio src={staticFile("sfx/blooper.wav")} volume={0.7} /></Sequence>
    <Sequence from={T.b2.from - 3}><Audio src={staticFile("sfx/blooper.wav")} volume={0.7} /></Sequence>
    <Banner />
    <Audio src={staticFile("audio/musica-nuevo.wav")} volume={(f) => interpolate(f, [0, 85, 125, 880, 920, 940, 974, 989, 1135, 1165], [0.4, 0.4, 0.085, 0.085, 0.2, 0.35, 0.35, 0.05, 0.05, 0], clamp)} />
  </AbsoluteFill>
);
