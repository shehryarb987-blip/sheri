"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { content } from "@/config/content";
import { useExperience } from "@/context/ExperienceContext";
import { audioEngine } from "@/lib/audio";
import { EASE_IN_OUT, EASE_OUT, slow } from "@/lib/animations";
import { CHAPTER } from "@/types";
import ChapterShell from "@/components/ui/ChapterShell";
import GoldButton from "@/components/ui/GoldButton";
import WaxSeal from "@/components/ui/WaxSeal";

type Stage = "sealed" | "breaking" | "opening" | "rising" | "reading";

const LEFT_HALF = "polygon(0 0, 53% 0, 45% 34%, 56% 61%, 46% 100%, 0 100%)";
const RIGHT_HALF = "polygon(53% 0, 100% 0, 100% 100%, 46% 100%, 56% 61%, 45% 34%)";

/** Chapter II — a sealed envelope, opened by her own hand. */
export default function ChapterTwo() {
  const { next } = useExperience();
  const c = content.secretLetter;
  const [stage, setStage] = useState<Stage>("sealed");
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  const open = () => {
    if (stage !== "sealed") return;
    audioEngine.crack();
    setStage("breaking");
    const at = (ms: number, s: Stage) =>
      timers.current.push(window.setTimeout(() => setStage(s), ms));
    at(800, "opening");
    at(2000, "rising");
    at(3700, "reading");
  };

  const flapOpen = stage === "opening" || stage === "rising";
  const flapBehind = stage === "rising";
  const sealBroken = stage !== "sealed";

  return (
    <ChapterShell
      index={CHAPTER.SECRET_LETTER}
      background={
        <>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,#2a0612_0%,#12060a_45%,#080608_80%)]" />
          <div className="absolute left-1/2 top-[42%] h-[110vmin] w-[110vmin] -translate-x-1/2 -translate-y-1/2">
            <div className="ambient-glow h-full w-full" />
          </div>
          <div className="vignette absolute inset-0" />
        </>
      }
    >
      <AnimatePresence mode="wait">
        {stage !== "reading" ? (
          <motion.div
            key="envelope"
            className="flex flex-col items-center"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0, transition: slow(0.5, 2) }}
            exit={{ opacity: 0, y: 70, scale: 0.92, transition: { duration: 0.9, ease: EASE_IN_OUT } }}
          >
            <div
              role="button"
              tabIndex={stage === "sealed" ? 0 : -1}
              aria-label="Open the envelope"
              aria-disabled={stage !== "sealed"}
              onClick={open}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  open();
                }
              }}
              className="relative mt-[18vh] rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-gold-light"
              style={{ width: "min(84vw, 400px)", aspectRatio: "3 / 2" }}
            >
              <div
                className={stage === "sealed" ? "float-soft absolute inset-0" : "absolute inset-0"}
                style={{ perspective: "1300px" }}
              >
                {/* cast shadow */}
                <div className="absolute -bottom-7 left-[7%] right-[7%] h-9 rounded-[50%] bg-black/70 blur-xl" />

                {/* back of the envelope (the lining you see once it is open) */}
                <div
                  className="absolute inset-0 rounded-[5px]"
                  style={{
                    background: "linear-gradient(180deg, #170006 0%, #26000b 100%)",
                    boxShadow: "0 0 0 1px rgba(212,175,114,0.5), 0 30px 60px -20px rgba(0,0,0,0.9)",
                  }}
                />

                {/* the letter inside */}
                <motion.div
                  className="paper absolute left-[6%] right-[6%] top-[7%] h-[86%] rounded-[3px] px-[9%] pt-[9%] text-left"
                  style={{ zIndex: 2 }}
                  animate={{ y: stage === "rising" ? "-62%" : "0%" }}
                  transition={{ duration: 1.5, ease: EASE_OUT }}
                >
                  <span className="block font-script text-[clamp(1.1rem,5.4vw,1.6rem)] text-rose">
                    {c.greeting}
                  </span>
                  {[86, 94, 70].map((w, i) => (
                    <span
                      key={i}
                      className="mt-[7%] block h-px bg-wine/20"
                      style={{ width: `${w}%` }}
                    />
                  ))}
                </motion.div>

                {/* front pocket */}
                <svg
                  viewBox="0 0 300 200"
                  preserveAspectRatio="none"
                  className="absolute inset-0 h-full w-full"
                  style={{ zIndex: 3, filter: "drop-shadow(0 -1px 2px rgba(0,0,0,0.35))" }}
                >
                  <defs>
                    <linearGradient id="env-side-l" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0" stopColor="#3d0213" />
                      <stop offset="1" stopColor="#2c000c" />
                    </linearGradient>
                    <linearGradient id="env-side-r" x1="1" y1="0" x2="0" y2="0">
                      <stop offset="0" stopColor="#3a0212" />
                      <stop offset="1" stopColor="#2a000b" />
                    </linearGradient>
                    <linearGradient id="env-bottom" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#4a0619" />
                      <stop offset="1" stopColor="#30000d" />
                    </linearGradient>
                    <filter id="env-grain" x="0" y="0" width="100%" height="100%">
                      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
                      <feColorMatrix values="0 0 0 0 1  0 0 0 0 0.85  0 0 0 0 0.8  0 0 0 0.09 0" />
                    </filter>
                    <clipPath id="env-front">
                      <polygon points="0,0 150,104 300,0 300,200 0,200" />
                    </clipPath>
                  </defs>
                  <polygon points="0,0 150,104 0,200" fill="url(#env-side-l)" />
                  <polygon points="300,0 150,104 300,200" fill="url(#env-side-r)" />
                  <polygon points="0,200 150,92 300,200" fill="url(#env-bottom)" />
                  <rect width="300" height="200" filter="url(#env-grain)" clipPath="url(#env-front)" />
                  <g fill="none" stroke="#D4AF72" strokeWidth="0.8" strokeLinejoin="round" opacity="0.8">
                    <polyline points="0,200 150,92 300,200" />
                    <polyline points="0,0 150,104 300,0" opacity="0.45" />
                    <polyline points="0.5,0 0.5,199.5 299.5,199.5 299.5,0" />
                  </g>
                </svg>

                {/* top flap — hinged along the top edge, two-sided */}
                <motion.div
                  className="absolute left-0 top-0 h-[58%] w-full"
                  style={{
                    zIndex: flapBehind ? 1 : 4,
                    transformOrigin: "50% 0%",
                    transformStyle: "preserve-3d",
                  }}
                  animate={{ rotateX: flapOpen ? 180 : 0 }}
                  transition={{ duration: 1.15, ease: EASE_IN_OUT }}
                >
                  <svg
                    viewBox="0 0 300 116"
                    preserveAspectRatio="none"
                    className="absolute inset-0 h-full w-full"
                    style={{
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      filter: "drop-shadow(0 4px 5px rgba(0,0,0,0.5))",
                    }}
                  >
                    <defs>
                      <linearGradient id="env-flap" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#3a0212" />
                        <stop offset="1" stopColor="#560a20" />
                      </linearGradient>
                    </defs>
                    <path d="M0,0 L300,0 L159,109 Q150,116 141,109 Z" fill="url(#env-flap)" />
                    <path
                      d="M0,0 L141,109 Q150,116 159,109 L300,0"
                      fill="none"
                      stroke="#D4AF72"
                      strokeWidth="0.9"
                      opacity="0.85"
                    />
                    <path
                      d="M14,3 L144,103 Q150,107 156,103 L286,3"
                      fill="none"
                      stroke="#D4AF72"
                      strokeWidth="0.4"
                      opacity="0.4"
                    />
                  </svg>
                  <svg
                    viewBox="0 0 300 116"
                    preserveAspectRatio="none"
                    className="absolute inset-0 h-full w-full"
                    style={{
                      transform: "rotateX(180deg)",
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                    }}
                  >
                    <path d="M0,0 L300,0 L159,109 Q150,116 141,109 Z" fill="#1d0008" />
                    <path
                      d="M0,0 L141,109 Q150,116 159,109 L300,0 Z"
                      fill="none"
                      stroke="#D4AF72"
                      strokeWidth="0.8"
                      opacity="0.6"
                    />
                  </svg>
                </motion.div>

                {/* wax seal — splits in two and falls away */}
                <div
                  className="absolute left-1/2 top-[57%] aspect-square w-[23%] -translate-x-1/2 -translate-y-1/2"
                  style={{ zIndex: 5 }}
                >
                  {!sealBroken && (
                    <div className="heartbeat absolute -inset-[22%] rounded-full bg-gold/25 blur-md" />
                  )}
                  {/* an unbroken seal sits on top until it is cracked, hiding the seam */}
                  {!sealBroken && (
                    <WaxSeal letter={c.sealLetter} tone="gold" className="absolute inset-0 z-10 w-full" />
                  )}
                  {[
                    { clip: LEFT_HALF, to: { x: -30, y: 74, rotate: -42, opacity: 0 } },
                    { clip: RIGHT_HALF, to: { x: 34, y: 86, rotate: 48, opacity: 0 } },
                  ].map((half, i) => (
                    <motion.div
                      key={i}
                      className="absolute inset-0"
                      style={{ clipPath: half.clip, WebkitClipPath: half.clip }}
                      animate={sealBroken ? half.to : { x: 0, y: 0, rotate: 0, opacity: 1 }}
                      transition={{ duration: 1, ease: [0.5, 0, 0.9, 0.6] }}
                    >
                      <WaxSeal letter={c.sealLetter} tone="gold" className="w-full" />
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            <motion.p
              className="mt-14 font-sans text-[0.68rem] uppercase tracking-[0.4em] text-gold/70"
              animate={{ opacity: stage === "sealed" ? [0.35, 1, 0.35] : 0 }}
              transition={
                stage === "sealed"
                  ? { duration: 3.2, repeat: Infinity, ease: "easeInOut", delay: 2 }
                  : { duration: 0.5 }
              }
            >
              {c.hint}
            </motion.p>
          </motion.div>
        ) : (
          <motion.div
            key="letter"
            className="flex w-full flex-col items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ perspective: "1200px" }}
          >
            <motion.article
              className="paper relative w-full max-w-[25rem] rounded-[4px] px-7 pb-10 pt-9 text-left sm:px-10"
              initial={{ opacity: 0, y: 60, rotateX: -22, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
              transition={slow(0, 1.7)}
            >
              <div className="pointer-events-none absolute inset-[9px] rounded-[2px] border border-gold-dark/35" />
              <motion.p
                className="font-script text-[2.1rem] leading-none text-rose"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={slow(0.9, 1.6)}
              >
                {c.greeting}
              </motion.p>
              {c.paragraphs.map((p, i) => (
                <motion.p
                  key={i}
                  className={
                    p.length <= 6
                      ? "mt-5 font-serif text-[1.9rem] font-medium italic leading-none text-rose"
                      : "mt-5 font-serif text-[1.24rem] leading-[1.55] text-wine"
                  }
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={slow(1.9 + i * 1.5, 1.6)}
                >
                  {p}
                </motion.p>
              ))}
            </motion.article>

            <motion.div
              className="mt-9"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={slow(1.9 + c.paragraphs.length * 1.5 + 0.4, 1.6)}
            >
              <GoldButton onClick={next}>{c.button}</GoldButton>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ChapterShell>
  );
}
