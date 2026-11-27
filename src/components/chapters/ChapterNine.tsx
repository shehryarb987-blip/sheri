"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { content } from "@/config/content";
import { useExperience } from "@/context/ExperienceContext";
import { audioEngine } from "@/lib/audio";
import { EASE_IN_OUT, slow } from "@/lib/animations";
import { CHAPTER } from "@/types";
import FloatingHearts from "@/components/effects/FloatingHearts";
import ChapterShell from "@/components/ui/ChapterShell";
import GoldButton from "@/components/ui/GoldButton";

function Corner({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 60 60" className={`absolute h-12 w-12 text-gold ${className}`} fill="none">
      <path d="M2 58 V14 Q2 2 14 2 H58" stroke="currentColor" strokeWidth="0.9" />
      <path d="M8 58 V18 Q8 8 18 8 H58" stroke="currentColor" strokeWidth="0.5" opacity="0.6" />
      <path
        d="M14 30 C14 20 20 14 30 14 M14 30 C18 30 22 26 22 22 C22 18 26 14 30 14"
        stroke="currentColor"
        strokeWidth="0.7"
      />
      <circle cx="14" cy="14" r="1.8" fill="currentColor" />
    </svg>
  );
}

function Flourish() {
  return (
    <svg viewBox="0 0 200 14" className="mx-auto h-3.5 w-44 text-gold" fill="none" aria-hidden="true">
      <path d="M0 7 H78 M122 7 H200" stroke="currentColor" strokeWidth="0.6" opacity="0.7" />
      <path d="M100 1.5 L105.5 7 L100 12.5 L94.5 7 Z" stroke="currentColor" strokeWidth="0.8" />
      <circle cx="84" cy="7" r="1.3" fill="currentColor" />
      <circle cx="116" cy="7" r="1.3" fill="currentColor" />
    </svg>
  );
}

/** An infinity whose right-hand loop is a heart, drawn in a single golden line. */
function InfinityHeart({ delay }: { delay: number }) {
  const d =
    "M60 30 C50 12 18 8 18 30 C18 52 50 48 60 30 C68 14 82 5 93 11 C103 17 101 27 95 30 C101 33 103 43 93 49 C82 55 68 46 60 30 Z";
  return (
    <svg viewBox="0 0 120 60" className="mx-auto h-[4.4rem] w-[8.8rem] overflow-visible" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="ih-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F3DDAE" />
          <stop offset="0.5" stopColor="#D4AF72" />
          <stop offset="1" stopColor="#A8854C" />
        </linearGradient>
      </defs>
      <motion.path
        d={d}
        stroke="rgba(243,221,174,0.5)"
        strokeWidth="5"
        strokeLinecap="round"
        style={{ filter: "blur(5px)" }}
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: [0, 0.9, 0.45, 0.9] }}
        transition={{
          pathLength: { duration: 3.4, delay, ease: EASE_IN_OUT },
          opacity: { duration: 6, delay, repeat: Infinity, repeatType: "mirror" },
        }}
      />
      <motion.path
        d={d}
        stroke="url(#ih-gold)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{
          pathLength: { duration: 3.4, delay, ease: EASE_IN_OUT },
          opacity: { duration: 0.4, delay },
        }}
      />
    </svg>
  );
}

/** Chapter IX — a keepsake certificate, and the last words. */
export default function ChapterNine() {
  const { restart, rush, reduced } = useExperience();
  const c = content.keepsake;

  // The closing flourish: one last sweep of gold dust and a rising chime as the symbol completes.
  useEffect(() => {
    const id = window.setTimeout(() => {
      audioEngine.shimmer();
      rush();
    }, 5200);
    return () => window.clearTimeout(id);
  }, [rush]);

  return (
    <ChapterShell
      index={CHAPTER.KEEPSAKE}
      background={
        <>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,#2b0510_0%,#12050a_50%,#080608_90%)]" />
          <div className="absolute left-1/2 top-[45%] h-[140vmin] w-[140vmin] -translate-x-1/2 -translate-y-1/2">
            <div className="ambient-glow h-full w-full" />
          </div>
          <FloatingHearts count={36} opacity={0.4} reduced={reduced} />
        </>
      }
    >
      <motion.article
        className="wine-paper glow-pulse relative w-full max-w-[26rem] rounded-[6px] px-7 py-11 sm:px-11 sm:py-14"
        initial={{ opacity: 0, y: 46, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={slow(0.5, 2.2)}
      >
        <div className="pointer-events-none absolute inset-[7px] rounded-[4px] border border-gold/70" />
        <div className="pointer-events-none absolute inset-[12px] rounded-[2px] border border-gold/25" />
        <Corner className="left-[16px] top-[16px]" />
        <Corner className="right-[16px] top-[16px] -scale-x-100" />
        <Corner className="bottom-[16px] left-[16px] -scale-y-100" />
        <Corner className="bottom-[16px] right-[16px] -scale-100" />

        <div className="relative">
          <InfinityHeart delay={1.8} />

          <motion.h1
            className="gold-foil mt-6 font-serif text-[clamp(1.5rem,6.6vw,2.05rem)] font-medium leading-[1.25] tracking-[0.12em]"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={slow(2.6, 1.8)}
          >
            {c.title}
          </motion.h1>

          <motion.div
            className="mt-5"
            initial={{ opacity: 0, scaleX: 0.4 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={slow(3.2, 1.6)}
          >
            <Flourish />
          </motion.div>

          <motion.p
            className="mt-5 pl-[0.5em] font-serif text-[clamp(2.4rem,11vw,3.3rem)] font-light leading-none tracking-[0.5em] text-ivory"
            initial={{ opacity: 0, letterSpacing: "0.9em" }}
            animate={{ opacity: 1, letterSpacing: "0.5em" }}
            transition={slow(3.8, 2.2)}
          >
            {c.recipient}
          </motion.p>

          <motion.p
            className="mx-auto mt-5 max-w-[17rem] font-sans text-[0.72rem] uppercase leading-[1.9] tracking-[0.2em] text-gold/85"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={slow(4.6, 1.8)}
          >
            {c.subtitle}
          </motion.p>

          <div className="mt-7">
            {c.finalLines.map((line, i) => (
              <motion.p
                key={i}
                className="font-serif text-[1.3rem] italic leading-[1.5] text-ivory/90"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={slow(5.6 + i * 1.5, 1.8)}
              >
                {line}
              </motion.p>
            ))}
          </div>

          <motion.p
            className="mt-7 whitespace-nowrap font-script text-[clamp(1.2rem,5.6vw,1.6rem)] leading-tight text-gold-light"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={slow(5.6 + c.finalLines.length * 1.5 + 0.6, 2)}
          >
            {c.madeFor}
          </motion.p>
        </div>
      </motion.article>

      <motion.div
        className="mt-9"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={slow(5.6 + c.finalLines.length * 1.5 + 2.4, 1.6)}
      >
        <GoldButton
          variant="ghost"
          onClick={restart}
          className="whitespace-nowrap px-6 text-[0.68rem] tracking-[0.18em]"
        >
          <span className="inline-flex items-center gap-2.5">
            <RotateCcw size={14} strokeWidth={1.5} aria-hidden="true" />
            {c.restart}
          </span>
        </GoldButton>
      </motion.div>
    </ChapterShell>
  );
}
