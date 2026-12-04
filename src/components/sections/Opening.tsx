"use client";

import { useState } from "react";
import { animate, motion, useMotionTemplate, useMotionValue, useTransform } from "framer-motion";
import { content } from "@/config/content";
import { EASE, EASE_IN_OUT } from "@/lib/stage";

interface Props {
  onOpen: () => void;
  reduced: boolean;
}

/**
 * The door. A dark, quiet threshold with a monogram drawn in one line of light.
 * When she opens it, the darkness parts from the centre like an iris and the
 * story is already glowing behind it.
 */
export default function Opening({ onOpen, reduced }: Props) {
  const c = content.opening;
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  // Radius of the opening iris, in pixels. Starts below zero so nothing shows through.
  const radius = useMotionValue(-140);
  const edge = useTransform(radius, (r) => r + 130);
  const mask = useMotionTemplate`radial-gradient(circle at 50% 50%, transparent ${radius}px, #000 ${edge}px)`;

  const open = () => {
    if (leaving) return;
    setLeaving(true);
    onOpen();
    if (reduced) return;
    animate(radius, Math.hypot(window.innerWidth, window.innerHeight) * 0.62, {
      duration: 2.6,
      ease: EASE_IN_OUT,
      onComplete: () => setGone(true),
    });
  };

  if (gone) return null;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${content.monogram} — ${c.eyebrow}`}
      className="tone-dark fixed inset-0 z-50 flex touch-none flex-col items-center justify-center overflow-hidden bg-ink px-8 text-center"
      style={reduced ? undefined : { maskImage: mask, WebkitMaskImage: mask }}
      animate={reduced && leaving ? { opacity: 0 } : undefined}
      transition={{ duration: 1 }}
      onAnimationComplete={() => {
        if (reduced && leaving) setGone(true);
      }}
    >
      {/* a faint breath of colour so the dark is never flat */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 h-[120vmin] w-[120vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(closest-side, rgba(122,58,150,0.34), rgba(58,24,100,0.16) 48%, transparent 72%)",
        }}
      />

      <motion.div
        className="relative flex flex-col items-center"
        animate={leaving ? { opacity: 0, scale: 0.94 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: EASE }}
      >
        <div className="relative h-36 w-36 sm:h-40 sm:w-40">
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
            <motion.circle
              cx="50"
              cy="50"
              r="47"
              fill="none"
              stroke="#F3C7B5"
              strokeWidth="0.5"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.9 }}
              transition={{ duration: 2.6, delay: 0.3, ease: EASE_IN_OUT }}
            />
            <motion.circle
              cx="50"
              cy="50"
              r="41"
              fill="none"
              stroke="#B9A0F5"
              strokeWidth="0.3"
              strokeDasharray="0.6 3.2"
              initial={{ opacity: 0, rotate: 0 }}
              animate={{ opacity: 0.6, rotate: 360 }}
              transition={{
                opacity: { duration: 2, delay: 1.6 },
                rotate: { duration: 90, repeat: Infinity, ease: "linear" },
              }}
              style={{ transformOrigin: "50px 50px" }}
            />
          </svg>
          <motion.span
            aria-hidden="true"
            className="name-light absolute inset-0 flex items-center justify-center font-display text-[2.1rem] italic sm:text-[2.4rem]"
            initial={{ opacity: 0, letterSpacing: "0.3em" }}
            animate={{ opacity: 1, letterSpacing: "0.04em" }}
            transition={{ duration: 2.4, delay: 1.1, ease: EASE }}
          >
            {content.monogram}
          </motion.span>
        </div>

        <motion.p
          className="eyebrow mt-10 !gap-0 before:!hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.8, delay: 2.3 }}
        >
          {c.eyebrow}
        </motion.p>

        <motion.p
          className="mt-6 max-w-[21rem] font-text text-[1.32rem] italic leading-[1.5] text-pearl/90 sm:max-w-[27rem] sm:text-[1.5rem]"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 2, delay: 3, ease: EASE }}
        >
          {c.line}
        </motion.p>

        <motion.div
          className="relative mt-11"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.8, delay: 4.3, ease: EASE }}
        >
          <span aria-hidden="true" className="breathe absolute inset-0 rounded-full border border-blush/60" />
          <button type="button" onClick={open} className="btn text-blush">
            <span>{c.button}</span>
          </button>
        </motion.div>

        <motion.p
          className="faint mt-7 font-sans text-[0.62rem] uppercase tracking-[0.3em]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.8, delay: 5.1 }}
        >
          {c.note}
        </motion.p>
      </motion.div>
    </motion.div>
  );
}
