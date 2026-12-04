"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { content } from "@/config/content";
import Section from "@/components/ui/Section";
import { Rise, Words } from "@/components/ui/Reveal";

// ---- A henna medallion, generated once: rings of petals around a small flower. ----

const round = (n: number) => Math.round(n * 100) / 100;
const polar = (r: number, a: number) => `${round(100 + r * Math.cos(a))} ${round(100 + r * Math.sin(a))}`;

function petalRing(count: number, inner: number, outer: number, offset = 0) {
  const step = (Math.PI * 2) / count;
  let d = "";
  for (let i = 0; i < count; i++) {
    const a0 = offset + i * step;
    const a1 = a0 + step;
    const tip = a0 + step / 2;
    d +=
      `M${polar(inner, a0)} ` +
      `Q${polar(outer * 0.94, a0 + step * 0.12)} ${polar(outer, tip)} ` +
      `Q${polar(outer * 0.94, a1 - step * 0.12)} ${polar(inner, a1)} `;
  }
  return d.trim();
}

function circle(r: number) {
  return `M${polar(r, 0)} A${r} ${r} 0 1 1 ${polar(r, Math.PI)} A${r} ${r} 0 1 1 ${polar(r, 0)}`;
}

const RINGS = [
  petalRing(8, 5, 20),
  circle(23),
  petalRing(12, 25, 44, Math.PI / 12),
  circle(47),
  petalRing(16, 49, 68),
  petalRing(16, 49, 60, Math.PI / 16),
  circle(71),
  petalRing(28, 73, 88, Math.PI / 28),
  circle(92),
];

const DOTS = Array.from({ length: 28 }, (_, i) => {
  const a = (i / 28) * Math.PI * 2;
  return { cx: round(100 + 96 * Math.cos(a)), cy: round(100 + 96 * Math.sin(a)) };
});

function Ring({ d, index, progress }: { d: string; index: number; progress: MotionValue<number> }) {
  const start = index * 0.085;
  const pathLength = useTransform(progress, [start, start + 0.3], [0, 1]);
  const opacity = useTransform(progress, [start, start + 0.04], [0, 1]);
  return (
    <motion.path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth={index % 2 ? 0.35 : 0.55}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ pathLength, opacity }}
    />
  );
}

// ---- Her name in Arabic calligraphy, cast in gold. ----

/** A small scroll-and-diamond ornament; drawn once and mirrored above and below the name. */
const CURL = "M97 66.4 C93.4 66.6 90 65.2 88.4 62.6 C87.3 60.7 88.2 58.8 89.9 59 C91.3 59.2 91.6 60.9 90.5 61.6";
const LEAF = "M96.6 67.6 C94 69.6 91 69.8 88.6 68.6 C91.2 68.6 93.6 68 96.6 67.6Z";
const DIAMOND = "M100 60.4 L101.9 66 L100 71.6 L98.1 66Z";
const SPARK = "M0 -3.2 Q0.3 -0.3 3.2 0 Q0.3 0.3 0 3.2 Q-0.3 0.3 -3.2 0 Q-0.3 -0.3 0 -3.2Z";

function Ornament({ flip }: { flip?: boolean }) {
  return (
    <g transform={flip ? "translate(0 200) scale(1 -1)" : undefined} filter="url(#gold-ornament)">
      <path d={DIAMOND} fill="url(#gold-fill)" />
      {[undefined, "translate(200 0) scale(-1 1)"].map((t, i) => (
        <g key={i} transform={t}>
          <path d={CURL} fill="none" stroke="url(#gold-fill)" strokeWidth={0.55} strokeLinecap="round" />
          <path d={LEAF} fill="url(#gold-fill)" />
        </g>
      ))}
    </g>
  );
}

/**
 * The name is real Arabic text set in a calligraphic font (so the letters join
 * exactly as they should), drawn in the same 200×200 space as the mandala so it
 * stays centred and in proportion at every screen size. The gold is built from a
 * champagne gradient, a lighting filter for the bevel, a fine grain and a glow.
 */
function GoldName({ text }: { text: string }) {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id="gold-well" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1a0d2c" stopOpacity={0.95} />
          <stop offset="78%" stopColor="#130922" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#130922" stopOpacity={0.78} />
        </radialGradient>
        <radialGradient id="gold-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f1d6a0" stopOpacity={0.2} />
          <stop offset="60%" stopColor="#e2b77a" stopOpacity={0.06} />
          <stop offset="100%" stopColor="#e2b77a" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="gold-fill" gradientUnits="userSpaceOnUse" x1="0" y1="58" x2="0" y2="142">
          <stop offset="0%" stopColor="#fff3cf" />
          <stop offset="24%" stopColor="#efcf8c" />
          <stop offset="46%" stopColor="#c99c50" />
          <stop offset="58%" stopColor="#f6dfa4" />
          <stop offset="78%" stopColor="#bb8c42" />
          <stop offset="100%" stopColor="#855d26" />
        </linearGradient>

        {/* bevelled, lit, lightly grained metal with a soft glow behind it */}
        <filter id="gold-emboss" x="-30%" y="-40%" width="160%" height="180%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="0.85" result="bump" />
          <feSpecularLighting
            in="bump"
            surfaceScale="5"
            specularConstant="1.25"
            specularExponent="20"
            lightingColor="#fff4d6"
            result="shine"
          >
            <feDistantLight azimuth="232" elevation="52" />
          </feSpecularLighting>
          <feComposite in="shine" in2="SourceAlpha" operator="in" result="shineIn" />

          <feDiffuseLighting in="bump" surfaceScale="5" diffuseConstant="1" lightingColor="#ffe6b0" result="shade">
            <feDistantLight azimuth="232" elevation="58" />
          </feDiffuseLighting>
          <feComposite in="SourceGraphic" in2="shade" operator="arithmetic" k1="0.62" k2="0.46" k3="0" k4="0" result="lit" />
          <feComposite in="lit" in2="SourceAlpha" operator="in" result="metal" />

          <feTurbulence type="fractalNoise" baseFrequency="1.7" numOctaves="2" seed="7" result="noise" />
          <feColorMatrix
            in="noise"
            type="matrix"
            values="0 0 0 0 1  0 0 0 0 0.95  0 0 0 0 0.8  0.5 0 0 0 -0.22"
            result="grain"
          />
          <feComposite in="grain" in2="SourceAlpha" operator="in" result="grainIn" />

          <feGaussianBlur in="SourceAlpha" stdDeviation="3.2" result="glowBlur" />
          <feFlood floodColor="#efc98a" floodOpacity="0.42" />
          <feComposite in2="glowBlur" operator="in" result="glow" />

          <feOffset in="SourceAlpha" dx="0.5" dy="0.9" result="dropOff" />
          <feGaussianBlur in="dropOff" stdDeviation="0.5" result="dropBlur" />
          <feFlood floodColor="#2a1606" floodOpacity="0.7" />
          <feComposite in2="dropBlur" operator="in" result="drop" />

          <feMerge>
            <feMergeNode in="glow" />
            <feMergeNode in="drop" />
            <feMergeNode in="metal" />
            <feMergeNode in="grainIn" />
            <feMergeNode in="shineIn" />
          </feMerge>
        </filter>

        <filter id="gold-ornament" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.1" result="b" />
          <feFlood floodColor="#efc98a" floodOpacity="0.5" />
          <feComposite in2="b" operator="in" result="glow" />
          <feMerge>
            <feMergeNode in="glow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* a quiet pool of shadow inside the mandala's inner ring, so the gold has room to breathe */}
      <circle cx={100} cy={100} r={46} fill="url(#gold-well)" />
      <circle cx={100} cy={100} r={46} fill="url(#gold-halo)" />

      <Ornament />
      <Ornament flip />

      <text
        x={NAME_X}
        y={NAME_BASELINE}
        textAnchor="middle"
        direction="rtl"
        lang="ar"
        fontSize={NAME_SIZE}
        fontWeight={700}
        fontStyle="italic"
        fill="url(#gold-fill)"
        stroke="#7c5826"
        strokeWidth={0.2}
        paintOrder="stroke"
        filter="url(#gold-emboss)"
        className="gold-name"
        style={{ fontFamily: 'var(--font-calligraphy), "Amiri", "Geeza Pro", "Segoe UI", serif' }}
      >
        {text}
      </text>

      {/* points of light resting on the strokes */}
      {SPARKS.map(([x, y, s, delay], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d={SPARK} fill="#fffbea" className="gold-spark" style={{ animationDelay: `${delay}s` }} />
        </g>
      ))}
    </svg>
  );
}

const NAME_SIZE = 60;
const NAME_BASELINE = 121.4;
/** The ink of these letters sits a little left of their advance box; this recentres it. */
const NAME_X = 105.6;
const SPARKS: Array<[number, number, number, number]> = [
  [70, 79, 1, 0],
  [133, 102, 0.7, -1.8],
  [88, 94, 0.5, -3.1],
];

/**
 * Her name's meaning. The medallion is drawn by her own scrolling — slowly,
 * line by line, the way henna is actually applied.
 */
export default function NameMeaning() {
  const c = content.name;
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 92%", "end 55%"] });
  const dots = useTransform(scrollYProgress, [0.85, 1], [0, 0.9]);

  return (
    <Section id="name" phase={0.26} tone="dark" label={c.label} number="02">
      <div className="grid items-center gap-12 md:grid-cols-[1fr_1.05fr] md:gap-16">
        <div ref={ref} className="accent relative mx-auto aspect-square w-[min(78vw,26rem)] md:w-full">
          <div className="slow-turn absolute inset-0">
            <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible" aria-hidden="true">
              {RINGS.map((d, i) => (
                <Ring key={i} d={d} index={i} progress={scrollYProgress} />
              ))}
              <motion.g style={{ opacity: dots }} fill="currentColor">
                {DOTS.map((dot, i) => (
                  <circle key={i} cx={dot.cx} cy={dot.cy} r={0.7} />
                ))}
              </motion.g>
            </svg>
          </div>
          {c.script && (
            <Rise
              className="absolute inset-0 flex items-center justify-center"
              delay={0.5}
              distance={0}
              amount={0.9}
            >
              <GoldName text={c.script} />
            </Rise>
          )}
        </div>

        <div>
          <Words as="h2" text={c.heading} className="display text-[clamp(2.4rem,8.4vw,4.4rem)] italic" />
          {c.paragraphs.map((p, i) => (
            <Rise key={i} delay={0.15 + i * 0.15}>
              <p className="muted mt-7 max-w-[34rem] font-text text-[1.28rem] leading-[1.6] sm:text-[1.42rem]">
                {p}
              </p>
            </Rise>
          ))}
        </div>
      </div>
    </Section>
  );
}
