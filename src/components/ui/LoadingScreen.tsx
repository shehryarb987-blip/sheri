"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { content } from "@/config/content";

const MIN_MS = 2200;
const MAX_MS = 5000;

/** A quiet monogram that holds the stage until the fonts are ready. */
export default function LoadingScreen({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    let finished = false;
    const started = performance.now();
    const finish = () => {
      if (finished) return;
      finished = true;
      const wait = Math.max(0, MIN_MS - (performance.now() - started));
      timers.push(window.setTimeout(onDone, wait));
    };
    const timers: number[] = [window.setTimeout(finish, MAX_MS)];
    if (document.fonts?.ready) document.fonts.ready.then(finish, finish);
    else finish();
    return () => {
      finished = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [onDone]);

  return (
    <motion.div
      role="status"
      aria-live="polite"
      className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-midnight"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 1.4, ease: [0.65, 0, 0.35, 1] } }}
    >
      <div className="relative h-28 w-28">
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90">
          <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(212,175,114,0.15)" strokeWidth="0.6" />
          <motion.circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="#D4AF72"
            strokeWidth="0.9"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0.2 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 2, ease: [0.65, 0, 0.35, 1] }}
          />
        </svg>
        <motion.span
          className="gold-foil absolute inset-0 flex items-center justify-center font-serif text-5xl font-light"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.6, delay: 0.3 }}
        >
          {content.loading.monogram}
        </motion.span>
      </div>
      <motion.p
        className="mt-8 px-8 text-center font-sans text-[0.68rem] uppercase tracking-[0.42em] text-gold/70"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.6, delay: 0.7 }}
      >
        {content.loading.caption}
      </motion.p>
    </motion.div>
  );
}
