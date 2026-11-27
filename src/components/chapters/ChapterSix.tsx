"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { content } from "@/config/content";
import { useExperience } from "@/context/ExperienceContext";
import { audioEngine } from "@/lib/audio";
import { clamp, EASE_OUT, slow } from "@/lib/animations";
import { useSteps } from "@/lib/hooks";
import { CHAPTER } from "@/types";
import FloatingHearts from "@/components/effects/FloatingHearts";
import Petals from "@/components/effects/Petals";
import ChapterShell from "@/components/ui/ChapterShell";
import GoldButton from "@/components/ui/GoldButton";
import RevealText from "@/components/ui/RevealText";

const MAX_MOUSE_DODGES = 4;
const MAX_TOUCH_HOPS = 1;

/** Chapter VI — the question. Everything before this was the approach. */
export default function ChapterSix() {
  const { go, reduced } = useExperience();
  const c = content.proposal;
  const step = useSteps([900, 3400, 8000, 11400]);
  const [declined, setDeclined] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const offsetRef = useRef({ x: 0, y: 0 });
  const dodges = useRef(0);
  const pointerType = useRef("mouse");
  const yesRef = useRef<HTMLButtonElement>(null);
  const noRef = useRef<HTMLButtonElement>(null);

  // Split the question across two balanced lines.
  const words = c.question.split(" ");
  const half = Math.ceil(words.length / 2);
  const lines = [words.slice(0, half), words.slice(half)].filter((l) => l.length);
  let letterIndex = 0;

  /** Moves the NO button somewhere else on screen — always fully visible and reachable. */
  const hop = (fromX?: number, fromY?: number) => {
    const el = noRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const home = { x: rect.left - offsetRef.current.x, y: rect.top - offsetRef.current.y };
    const yes = yesRef.current?.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 16;

    // Stay in the open space beneath the YES button so it never covers the question.
    const floor = vh - rect.height - margin - 28;
    const ceiling = Math.min(yes ? yes.bottom + 16 : vh * 0.6, floor);

    for (let attempt = 0; attempt < 40; attempt++) {
      const x = margin + Math.random() * Math.max(0, vw - rect.width - margin * 2);
      const y = clamp(ceiling + Math.random() * (floor - ceiling), ceiling, floor);
      const overlapsYes =
        yes &&
        x < yes.right + 14 &&
        x + rect.width > yes.left - 14 &&
        y < yes.bottom + 14 &&
        y + rect.height > yes.top - 14;
      const cx = x + rect.width / 2;
      const cy = y + rect.height / 2;
      const tooClose = fromX !== undefined && fromY !== undefined && Math.hypot(cx - fromX, cy - fromY) < 150;
      const barelyMoved = Math.hypot(x - rect.left, y - rect.top) < 50;
      if (overlapsYes || tooClose || barelyMoved) continue;
      offsetRef.current = { x: x - home.x, y: y - home.y };
      setOffset(offsetRef.current);
      return;
    }
  };

  const onNoEnter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || reduced || dodges.current >= MAX_MOUSE_DODGES) return;
    dodges.current += 1;
    hop(e.clientX, e.clientY);
  };

  const onNoClick = (e: React.MouseEvent) => {
    const keyboard = e.detail === 0; // keyboard activation always selects immediately
    const touch = pointerType.current !== "mouse";
    if (!keyboard && touch && !reduced && dodges.current < MAX_TOUCH_HOPS) {
      dodges.current += 1;
      hop();
      return;
    }
    setDeclined(true);
  };

  const askAgain = () => {
    dodges.current = MAX_MOUSE_DODGES; // no more games the second time
    offsetRef.current = { x: 0, y: 0 };
    setOffset(offsetRef.current);
    setDeclined(false);
  };

  const sayYes = () => {
    audioEngine.shimmer();
    go(CHAPTER.CELEBRATION);
  };

  const buttonsReady = step >= 4;

  return (
    <ChapterShell
      index={CHAPTER.PROPOSAL}
      background={
        <>
          <div className="wine-paper absolute inset-0" />
          <div className="absolute left-1/2 top-[40%] h-[135vmin] w-[135vmin] -translate-x-1/2 -translate-y-1/2">
            <div className="ambient-glow h-full w-full" />
          </div>
          <FloatingHearts count={46} opacity={0.42} reduced={reduced} />
          <Petals count={15} reduced={reduced} />
          <div className="vignette absolute inset-0" />
        </>
      }
      foreground={
        <AnimatePresence>
          {declined && (
            <motion.div
              key="not-yet"
              role="dialog"
              aria-modal="true"
              aria-labelledby="not-yet-title"
              className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-midnight/85 px-7 text-center backdrop-blur-md"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9 }}
            >
              <motion.h2
                id="not-yet-title"
                className="font-serif text-[clamp(2rem,8.5vw,3.2rem)] font-light italic text-ivory"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={slow(0.3, 1.4)}
              >
                {c.notYet.title}
              </motion.h2>
              <motion.p
                className="mt-5 max-w-[22rem] font-sans text-[0.98rem] leading-relaxed text-ivory/75"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={slow(0.8, 1.4)}
              >
                {c.notYet.body}
              </motion.p>
              <motion.div
                className="mt-9 flex w-full max-w-[20rem] flex-col gap-3.5"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={slow(1.4, 1.4)}
              >
                <GoldButton
                  onClick={askAgain}
                  ref={(el) => el?.focus({ preventScroll: true })}
                >
                  {c.notYet.askAgain}
                </GoldButton>
                <GoldButton variant="ghost" onClick={() => go(CHAPTER.LOVE_LETTER)}>
                  {c.notYet.readLetter}
                </GoldButton>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      }
    >
      <motion.p
        className="pl-[0.6em] font-sans text-[0.8rem] uppercase tracking-[0.6em] text-gold"
        initial={{ opacity: 0, letterSpacing: "1.1em" }}
        animate={step >= 1 ? { opacity: 1, letterSpacing: "0.6em" } : undefined}
        transition={slow(0, 2.6)}
      >
        {c.name}
      </motion.p>

      <div className="mt-6 min-h-[4rem]">
        {step >= 2 && (
          <RevealText
            text={c.line}
            stagger={0.17}
            className="mx-auto max-w-[19rem] font-serif text-[1.5rem] italic leading-snug text-ivory/90 sm:max-w-none sm:text-[1.8rem]"
          />
        )}
      </div>

      <h1 className="sr-only">{c.question}</h1>
      <div aria-hidden="true" className="relative mt-7 min-h-[clamp(6.5rem,min(31vw,24vh),17rem)]">
        <motion.div
          className="absolute left-1/2 top-1/2 h-[140%] w-[130%] -translate-x-1/2 -translate-y-1/2"
          style={{
            background: "radial-gradient(closest-side, rgba(212,175,114,0.26), transparent 72%)",
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: step >= 3 ? 1 : 0 }}
          transition={{ duration: 3.5 }}
        />
        {lines.map((line, li) => (
          <div
            key={li}
            className="relative whitespace-nowrap font-serif text-[clamp(3rem,min(14.5vw,11.5vh),8.2rem)] font-medium leading-[1.04] tracking-[0.03em]"
          >
            {line.map((word, wi) => (
              <span key={wi} className="inline-block">
                {word.split("").map((ch) => {
                  const i = letterIndex++;
                  return (
                    <motion.span
                      key={i}
                      className="gold-foil inline-block"
                      style={{ filter: "drop-shadow(0 0 18px rgba(212,175,114,0.35))" }}
                      initial={{ opacity: 0, y: 34, scale: 1.25 }}
                      animate={step >= 3 ? { opacity: 1, y: 0, scale: 1 } : undefined}
                      transition={{ duration: 1.5, delay: i * 0.13, ease: EASE_OUT }}
                    >
                      {ch}
                    </motion.span>
                  );
                })}
                {wi < line.length - 1 && <span className="inline-block w-[0.26em]" />}
              </span>
            ))}
          </div>
        ))}
      </div>

      <motion.div
        className="mt-10 flex w-full max-w-[21rem] flex-col items-center gap-4"
        initial={{ opacity: 0, y: 18 }}
        animate={buttonsReady ? { opacity: 1, y: 0 } : undefined}
        transition={slow(0, 1.8)}
        style={{ pointerEvents: buttonsReady ? "auto" : "none" }}
        aria-hidden={!buttonsReady}
      >
        <GoldButton
          ref={yesRef}
          variant="solid"
          onClick={sayYes}
          tabIndex={buttonsReady ? 0 : -1}
          className="min-h-[62px] w-full whitespace-nowrap px-4 text-[0.8rem] tracking-[0.13em]"
        >
          {c.yes}
        </GoldButton>

        <motion.div
          animate={{ x: offset.x, y: offset.y }}
          transition={{ type: "spring", stiffness: 170, damping: 18 }}
          className="relative z-20"
        >
          <GoldButton
            ref={noRef}
            variant="ghost"
            onPointerDown={(e) => {
              pointerType.current = e.pointerType;
            }}
            onPointerEnter={onNoEnter}
            onClick={onNoClick}
            tabIndex={buttonsReady ? 0 : -1}
            className="min-h-[50px] px-7 text-[0.72rem]"
          >
            {c.no}
          </GoldButton>
        </motion.div>
      </motion.div>
    </ChapterShell>
  );
}
