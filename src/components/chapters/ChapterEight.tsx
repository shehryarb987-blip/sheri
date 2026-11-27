"use client";

import { motion } from "framer-motion";
import { content } from "@/config/content";
import { useExperience } from "@/context/ExperienceContext";
import { EASE_OUT, slow } from "@/lib/animations";
import { CHAPTER } from "@/types";
import Petals from "@/components/effects/Petals";
import ChapterShell from "@/components/ui/ChapterShell";
import GoldButton from "@/components/ui/GoldButton";
import WaxSeal from "@/components/ui/WaxSeal";

const OPEN_AT = 0.8; // seconds before the letter unfolds
const FIRST_LINE_AT = OPEN_AT + 1.7;
const LINE_GAP = 1.5;

/** Chapter VIII — a private letter, in handwriting, on ivory paper. */
export default function ChapterEight() {
  const { next, reduced } = useExperience();
  const c = content.loveLetter;
  const lines = [c.greeting, ...c.paragraphs, c.signOff];
  const doneAt = FIRST_LINE_AT + lines.length * LINE_GAP;

  return (
    <ChapterShell
      index={CHAPTER.LOVE_LETTER}
      background={
        <>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,#3a0312_0%,#1a0409_48%,#080608_88%)]" />
          <div className="absolute left-1/2 top-[40%] h-[120vmin] w-[120vmin] -translate-x-1/2 -translate-y-1/2">
            <div className="ambient-glow h-full w-full" />
          </div>
          <Petals count={8} reduced={reduced} />
        </>
      }
    >
      <div className="w-full max-w-[27rem]" style={{ perspective: "1400px" }}>
        <motion.article
          className="paper relative rounded-[4px] px-7 pb-16 pt-10 text-left sm:px-11 sm:pt-12"
          style={{ transformOrigin: "50% 0%" }}
          initial={{ opacity: 0, rotateX: -72, y: 40, scaleY: 0.7 }}
          animate={{ opacity: 1, rotateX: 0, y: 0, scaleY: 1 }}
          transition={{ duration: 2, delay: OPEN_AT, ease: EASE_OUT }}
        >
          {/* fine gold rule and the two fold lines of a letter that has been opened */}
          <div className="pointer-events-none absolute inset-[10px] rounded-[2px] border border-gold-dark/35" />
          <div className="pointer-events-none absolute inset-x-0 top-1/3 h-px bg-gradient-to-r from-transparent via-wine/10 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 top-2/3 h-px bg-gradient-to-r from-transparent via-wine/10 to-transparent" />

          {lines.map((line, i) => {
            const isGreeting = i === 0;
            const isSignOff = i === lines.length - 1;
            return (
              <motion.p
                key={i}
                className={
                  isGreeting
                    ? "font-script text-[2.35rem] leading-none text-rose"
                    : isSignOff
                      ? "mt-8 text-right font-script text-[1.95rem] leading-none text-rose"
                      : "mt-4 font-script text-[1.4rem] leading-[1.4] text-wine sm:text-[1.55rem]"
                }
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={slow(FIRST_LINE_AT + i * LINE_GAP, 1.8)}
              >
                {line}
              </motion.p>
            );
          })}

          <motion.div
            className="absolute -bottom-6 left-9 w-[4.6rem]"
            initial={{ opacity: 0, scale: 1.7, rotate: -24 }}
            animate={{ opacity: 1, scale: 1, rotate: -9 }}
            transition={{ duration: 0.7, delay: doneAt, ease: [0.3, 1.4, 0.5, 1] }}
          >
            <WaxSeal letter={c.sealLetter} tone="gold" className="w-full" />
          </motion.div>
        </motion.article>
      </div>

      <motion.div
        className="mt-14"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={slow(doneAt + 0.9, 1.6)}
      >
        <GoldButton onClick={next}>{c.button}</GoldButton>
      </motion.div>
    </ChapterShell>
  );
}
