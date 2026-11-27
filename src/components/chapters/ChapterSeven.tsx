"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { content } from "@/config/content";
import { useExperience } from "@/context/ExperienceContext";
import { audioEngine } from "@/lib/audio";
import { EASE_OUT, slow } from "@/lib/animations";
import { useSteps } from "@/lib/hooks";
import { CHAPTER } from "@/types";
import Celebration from "@/components/effects/Celebration";
import FloatingHearts from "@/components/effects/FloatingHearts";
import Petals from "@/components/effects/Petals";
import ChapterShell from "@/components/ui/ChapterShell";
import GoldButton from "@/components/ui/GoldButton";
import RevealText from "@/components/ui/RevealText";

/** Chapter VII — she said yes. Fireworks, confetti, and the piano at full voice. */
export default function ChapterSeven() {
  const { next, rush, reduced } = useExperience();
  const c = content.celebration;
  const step = useSteps([700, 3400, 7200, 10400]);
  const [burst, setBurst] = useState(0);

  const replay = () => {
    setBurst((b) => b + 1);
    audioEngine.shimmer();
    rush();
  };

  const controlsReady = step >= 4;

  return (
    <ChapterShell
      index={CHAPTER.CELEBRATION}
      background={
        <>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,#6a0c26_0%,#3b0211_40%,#12040a_85%)]" />
          <motion.div
            className="absolute left-1/2 top-[38%] h-[150vmin] w-[150vmin] -translate-x-1/2 -translate-y-1/2"
            animate={reduced ? undefined : { scale: [1, 1.12, 1], opacity: [0.85, 1, 0.85] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            style={{
              background:
                "radial-gradient(closest-side, rgba(243,221,174,0.3), rgba(212,175,114,0.1) 45%, transparent 72%)",
            }}
          />
          <Celebration burstKey={burst} reduced={reduced} />
          <FloatingHearts count={260} opacity={0.7} reduced={reduced} />
          <Petals count={20} reduced={reduced} />
        </>
      }
    >
      <motion.h1
        key={burst}
        className="gold-foil font-serif text-[clamp(3rem,min(14vw,11vh),7.6rem)] font-medium leading-[1.02] tracking-[0.02em]"
        style={{ filter: "drop-shadow(0 0 26px rgba(243,221,174,0.45))" }}
        initial={{ opacity: 0, scale: 0.7, y: 20 }}
        animate={step >= 1 ? { opacity: 1, scale: 1, y: 0 } : undefined}
        transition={{ duration: 1.8, ease: EASE_OUT }}
      >
        {c.title}
      </motion.h1>

      <div className="mt-7 min-h-[9.5rem]">
        {step >= 2 && (
          <RevealText
            text={c.lineOne}
            stagger={0.13}
            className="mx-auto max-w-[20rem] font-sans text-[0.86rem] uppercase leading-[1.9] tracking-[0.3em] text-ivory sm:max-w-[34rem]"
          />
        )}
        {step >= 3 && (
          <RevealText
            text={c.lineTwo}
            stagger={0.14}
            className="mx-auto mt-6 max-w-[20rem] font-serif text-[1.5rem] italic leading-snug text-gold-light sm:max-w-[34rem] sm:text-[1.9rem]"
          />
        )}
      </div>

      <motion.div
        className="mt-8 flex w-full max-w-[21rem] flex-col items-center gap-3.5"
        initial={{ opacity: 0, y: 16 }}
        animate={controlsReady ? { opacity: 1, y: 0 } : undefined}
        transition={slow(0, 1.6)}
        style={{ pointerEvents: controlsReady ? "auto" : "none" }}
        aria-hidden={!controlsReady}
      >
        <GoldButton
          variant="solid"
          onClick={next}
          tabIndex={controlsReady ? 0 : -1}
          className="w-full px-5"
        >
          {c.button}
        </GoldButton>
        <GoldButton onClick={replay} tabIndex={controlsReady ? 0 : -1} className="w-full px-5">
          <span className="inline-flex items-center gap-2.5">
            <Sparkles size={15} strokeWidth={1.5} aria-hidden="true" />
            {c.replay}
          </span>
        </GoldButton>
      </motion.div>
    </ChapterShell>
  );
}
