"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { content } from "@/config/content";
import { useExperience } from "@/context/ExperienceContext";
import { slow } from "@/lib/animations";
import { CHAPTER } from "@/types";
import Petals from "@/components/effects/Petals";
import StarField from "@/components/effects/StarField";
import ChapterShell from "@/components/ui/ChapterShell";
import GoldButton from "@/components/ui/GoldButton";
import RevealText from "@/components/ui/RevealText";

const HOLD_MS = 6200;

/** Chapter III — a night sky with her initial written in the stars. */
export default function ChapterThree() {
  const { next, reduced } = useExperience();
  const c = content.universe;
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const last = index === c.messages.length - 1;

  useEffect(() => {
    const id = window.setTimeout(
      () => (last ? setReady(true) : setIndex((i) => i + 1)),
      last ? 3600 : HOLD_MS + (index === 0 ? 1600 : 0),
    );
    return () => window.clearTimeout(id);
  }, [index, last]);

  const advance = () => {
    if (!last) setIndex((i) => i + 1);
  };

  return (
    <ChapterShell
      index={CHAPTER.UNIVERSE}
      onClick={advance}
      background={
        <>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#050308_0%,#0b0611_45%,#1a0611_100%)]" />
          <StarField reduced={reduced} />
          <div className="absolute -bottom-[45vmin] left-1/2 h-[110vmin] w-[150vmin] -translate-x-1/2">
            <div className="ambient-glow h-full w-full" />
          </div>
          <Petals count={7} reduced={reduced} />
        </>
      }
    >
      <div aria-live="polite" className="flex min-h-[11rem] items-center justify-center">
        <AnimatePresence mode="wait">
          <RevealText
            key={index}
            as="h2"
            text={c.messages[index]}
            delay={index === 0 ? 1.6 : 0.2}
            stagger={0.16}
            className="max-w-[20rem] font-serif text-[clamp(2rem,8.2vw,3.7rem)] font-light leading-[1.18] text-ivory sm:max-w-[38rem]"
          />
        </AnimatePresence>
      </div>

      <div className="mt-10 flex h-[54px] items-center justify-center">
        <AnimatePresence mode="wait">
          {ready ? (
            <motion.div
              key="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={slow(0, 1.6)}
            >
              <GoldButton onClick={next}>{c.button}</GoldButton>
            </motion.div>
          ) : (
            <motion.p
              key="hint"
              aria-hidden="true"
              className="font-sans text-[0.62rem] uppercase tracking-[0.4em] text-gold/45"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 1.5, delay: 4 } }}
              exit={{ opacity: 0, transition: { duration: 0.5 } }}
            >
              {c.tapHint}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </ChapterShell>
  );
}
