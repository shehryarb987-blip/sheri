"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { content } from "@/config/content";
import { audioEngine } from "@/lib/audio";
import { EASE, flash } from "@/lib/stage";
import Section from "@/components/ui/Section";
import { Rise } from "@/components/ui/Reveal";

/** Two names and the small word that joins them — which is hiding one last line. */
export default function Closing() {
  const c = content.closing;
  const [found, setFound] = useState(false);

  const reveal = () => {
    flash(1);
    audioEngine.shimmer();
    setFound(true);
  };

  return (
    <Section id="always" phase={1} tone="light" innerClassName="text-center">
      <motion.h2
        className="display flex flex-wrap items-baseline justify-center gap-x-[0.22em] text-[clamp(3.2rem,13.5vw,9rem)] leading-[1]"
        aria-label={`${c.names[0]} & ${c.names[1]}`}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.7 }}
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.35 } } }}
      >
        <motion.span
          aria-hidden="true"
          variants={{ hidden: { opacity: 0, x: -30 }, show: { opacity: 1, x: 0 } }}
          transition={{ duration: 1.6, ease: EASE }}
        >
          {c.names[0]}
        </motion.span>

        <motion.span
          className="relative inline-flex"
          variants={{ hidden: { opacity: 0, scale: 0.6 }, show: { opacity: 1, scale: 1 } }}
          transition={{ duration: 1.6, ease: EASE }}
        >
          {!found && (
            <span
              aria-hidden="true"
              className="breathe absolute left-1/2 top-1/2 -ml-[0.42em] -mt-[0.42em] h-[0.84em] w-[0.84em] rounded-full border border-[var(--accent)]"
            />
          )}
          <button
            type="button"
            onClick={reveal}
            aria-label={c.secretHint}
            aria-expanded={found}
            aria-controls="secret-line"
            className="accent focus-ring relative rounded-full px-[0.12em] italic transition-transform duration-700 hover:scale-110"
          >
            &amp;
          </button>
        </motion.span>

        <motion.span
          aria-hidden="true"
          variants={{ hidden: { opacity: 0, x: 30 }, show: { opacity: 1, x: 0 } }}
          transition={{ duration: 1.6, ease: EASE }}
        >
          {c.names[1]}
        </motion.span>
      </motion.h2>

      <Rise delay={0.9} distance={12}>
        <p className="mt-8 font-text text-[1.4rem] italic sm:text-[1.7rem]">{c.line}</p>
      </Rise>

      <div id="secret-line" className="mx-auto mt-9 flex min-h-[8rem] max-w-[34rem] items-start justify-center" aria-live="polite">
        <AnimatePresence mode="wait">
          {found ? (
            <motion.p
              key="secret"
              className="accent font-text text-[1.5rem] leading-[1.45] sm:text-[1.85rem]"
              initial={{ opacity: 0, y: 18, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 2, delay: 0.25, ease: EASE }}
            >
              {c.secret}
            </motion.p>
          ) : (
            <motion.p
              key="hint"
              className="faint font-sans text-[0.64rem] uppercase tracking-[0.3em]"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.4 } }}
              viewport={{ once: true }}
              transition={{ duration: 1.6, delay: 2.2 }}
            >
              {c.secretHint}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <Rise delay={0.4} className="mt-10">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="btn"
          style={{ "--btn-ink": "#fbf3ea" } as React.CSSProperties}
        >
          <span className="inline-flex items-center gap-3">
            <ArrowUp size={14} strokeWidth={1.4} aria-hidden="true" />
            {c.again}
          </span>
        </button>
      </Rise>

      <p
        className="faint mx-auto mt-16 max-w-[17rem] text-balance font-sans text-[0.6rem] uppercase leading-[2] tracking-[0.3em] sm:max-w-none"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        {c.footer}
      </p>
    </Section>
  );
}
