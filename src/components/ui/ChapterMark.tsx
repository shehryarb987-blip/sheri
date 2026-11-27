"use client";

import { AnimatePresence, motion } from "framer-motion";
import { content } from "@/config/content";

/** A discreet editorial chapter number in the top-left corner. */
export default function ChapterMark({ chapter }: { chapter: number }) {
  const meta = content.chapters[chapter];
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute z-40 flex h-11 items-center"
      style={{
        top: "max(0.9rem, env(safe-area-inset-top))",
        left: "max(1.25rem, env(safe-area-inset-left))",
      }}
    >
      <AnimatePresence mode="wait">
        {chapter > 0 && (
          <motion.div
            key={chapter}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, delay: 0.9 }}
            className="flex items-center gap-3 font-sans text-[0.6rem] uppercase tracking-[0.34em] text-gold/65"
          >
            <span className="font-serif text-sm tracking-[0.1em] text-gold">{meta.numeral}</span>
            <span className="h-px w-5 bg-gold/40" />
            <span className="max-w-[46vw] truncate">{meta.title}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
