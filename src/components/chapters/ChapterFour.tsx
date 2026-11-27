"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { content } from "@/config/content";
import { useExperience } from "@/context/ExperienceContext";
import { slow } from "@/lib/animations";
import { CHAPTER } from "@/types";
import ChapterShell from "@/components/ui/ChapterShell";
import GoldButton from "@/components/ui/GoldButton";
import RevealText from "@/components/ui/RevealText";

const HOLD_MS = 6800;

/** Chapter IV — five quiet scenes. One thought at a time, with room to breathe. */
export default function ChapterFour() {
  const { next } = useExperience();
  const c = content.feelings;
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const total = c.scenes.length;
  const last = index === total - 1;

  useEffect(() => {
    const id = window.setTimeout(
      () => (last ? setReady(true) : setIndex((i) => i + 1)),
      last ? 4000 : HOLD_MS,
    );
    return () => window.clearTimeout(id);
  }, [index, last]);

  const advance = () => {
    if (!last) setIndex((i) => i + 1);
  };

  // The room slowly warms from black to wine as the feelings are named.
  const warmth = total > 1 ? index / (total - 1) : 1;

  return (
    <ChapterShell
      index={CHAPTER.FEELINGS}
      onClick={advance}
      background={
        <>
          <div className="absolute inset-0 bg-midnight" />
          <motion.div
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_55%,#4a0518_0%,#2a000c_42%,#080608_82%)]"
            animate={{ opacity: 0.25 + warmth * 0.75 }}
            transition={{ duration: 3.5, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute left-1/2 top-1/2 h-[120vmin] w-[120vmin] -translate-x-1/2 -translate-y-1/2"
            animate={{ opacity: 0.35 + warmth * 0.65 }}
            transition={{ duration: 3.5, ease: "easeInOut" }}
          >
            <div className="ambient-glow h-full w-full" />
          </motion.div>
          <div className="vignette absolute inset-0" />
        </>
      }
    >
      <div aria-live="polite" className="flex min-h-[15rem] items-center justify-center">
        <AnimatePresence mode="wait">
          <RevealText
            key={index}
            as="h2"
            text={c.scenes[index]}
            highlight={content.recipient}
            delay={index === 0 ? 1.2 : 0.3}
            stagger={0.17}
            className="max-w-[20.5rem] font-serif text-[clamp(2.15rem,9vw,4.4rem)] font-light leading-[1.14] text-ivory sm:max-w-[44rem]"
          />
        </AnimatePresence>
      </div>

      <div className="mt-8 flex h-[54px] items-center justify-center">
        <AnimatePresence>
          {ready && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={slow(0, 1.6)}
            >
              <GoldButton onClick={next}>{c.button}</GoldButton>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* scene progress */}
      <div
        className="mt-9 flex items-center gap-2.5"
        role="img"
        aria-label={`Scene ${index + 1} of ${total}`}
      >
        {c.scenes.map((_, i) => (
          <span
            key={i}
            className="h-px transition-all duration-[1200ms] ease-out"
            style={{
              width: i === index ? 30 : 14,
              background: i <= index ? "#D4AF72" : "rgba(247,240,230,0.22)",
            }}
          />
        ))}
      </div>
    </ChapterShell>
  );
}
