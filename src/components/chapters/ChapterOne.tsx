"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { content } from "@/config/content";
import { useExperience } from "@/context/ExperienceContext";
import { slow } from "@/lib/animations";
import { useSteps } from "@/lib/hooks";
import { CHAPTER } from "@/types";
import ChapterShell from "@/components/ui/ChapterShell";
import GoldButton from "@/components/ui/GoldButton";
import RevealText from "@/components/ui/RevealText";

/** Chapter I — darkness, a single warm light, and her name. */
export default function ChapterOne() {
  const { next, audio } = useExperience();
  const c = content.firstImpression;
  const step = useSteps([500, 1700, 4300, 6400, 8300]);
  const [entered, setEntered] = useState(false);

  const enter = () => {
    if (entered) return;
    setEntered(true);
    audio.start(); // inside the tap, so iPhone Safari allows the music to begin
    next();
  };

  return (
    <ChapterShell
      index={CHAPTER.FIRST_IMPRESSION}
      background={
        <>
          <div className="absolute inset-0 bg-midnight" />
          <motion.div
            className="absolute left-1/2 top-[44%] h-[130vmin] w-[130vmin] -translate-x-1/2 -translate-y-1/2"
            initial={{ opacity: 0 }}
            animate={{ opacity: step >= 1 ? 1 : 0 }}
            transition={{ duration: 4.5, ease: "easeOut" }}
          >
            <div className="ambient-glow h-full w-full" />
          </motion.div>
          <div className="vignette absolute inset-0" />
        </>
      }
    >
      <h1 className="sr-only">{c.name}</h1>
      <div
        aria-hidden="true"
        className="flex justify-center pl-[0.2em] font-serif text-[clamp(4.2rem,23vw,11rem)] font-light leading-none tracking-[0.2em]"
      >
        {c.name.split("").map((letter, i) => (
          <motion.span
            key={i}
            className="gold-foil inline-block"
            initial={{ opacity: 0, y: 26, scale: 1.08 }}
            animate={step >= 2 ? { opacity: 1, y: 0, scale: 1 } : undefined}
            transition={slow(i * 0.34, 2.4)}
          >
            {letter}
          </motion.span>
        ))}
      </div>

      <motion.div
        aria-hidden="true"
        className="mt-7 h-px w-28 bg-gradient-to-r from-transparent via-gold to-transparent"
        initial={{ scaleX: 0, opacity: 0 }}
        animate={step >= 3 ? { scaleX: 1, opacity: 1 } : undefined}
        transition={slow(0, 2)}
      />

      <div className="mt-7 min-h-[7.5rem] max-w-[22rem]">
        {step >= 3 && (
          <RevealText
            text={c.lineOne}
            className="font-serif text-[1.45rem] italic leading-snug text-ivory/90 sm:text-2xl"
          />
        )}
        {step >= 4 && (
          <RevealText
            text={c.lineTwo}
            className="mt-5 font-sans text-[0.74rem] uppercase leading-relaxed tracking-[0.26em] text-gold/75"
            stagger={0.08}
          />
        )}
      </div>

      <motion.div
        className="mt-8"
        initial={{ opacity: 0, y: 14 }}
        animate={step >= 5 ? { opacity: 1, y: 0 } : undefined}
        transition={slow(0, 1.8)}
        style={{ pointerEvents: step >= 5 ? "auto" : "none" }}
      >
        <GoldButton onClick={enter} tabIndex={step >= 5 ? 0 : -1} aria-hidden={step < 5}>
          {c.button}
        </GoldButton>
      </motion.div>
    </ChapterShell>
  );
}
