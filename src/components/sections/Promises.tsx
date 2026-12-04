"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { content } from "@/config/content";
import { audioEngine } from "@/lib/audio";
import { EASE, cn, flash } from "@/lib/stage";
import Section from "@/components/ui/Section";
import { Rise, Words } from "@/components/ui/Reveal";

// A soft rising scale: each promise opened sounds one note higher than the last.
const NOTES = [73, 77, 80, 82, 85];

/**
 * Five promises, each closed until she touches it. Opening the last one
 * reveals a line that is not visible anywhere else.
 */
export default function Promises() {
  const c = content.promises;
  const [open, setOpen] = useState<Set<number>>(new Set());
  const [seen, setSeen] = useState<Set<number>>(new Set());
  const allSeen = seen.size === c.items.length;

  const toggle = (i: number) => {
    const next = new Set(open);
    if (next.has(i)) {
      next.delete(i);
    } else {
      next.add(i);
      if (!seen.has(i)) {
        const seenNext = new Set(seen).add(i);
        setSeen(seenNext);
        audioEngine.chime(NOTES[seenNext.size - 1] ?? 85);
        if (seenNext.size === c.items.length) {
          flash(0.8);
          audioEngine.shimmer();
        }
      }
    }
    setOpen(next);
  };

  return (
    <Section id="promises" phase={0.5} tone="dark" label={c.label} number="04">
      <div className="grid gap-12 md:grid-cols-[0.9fr_1.1fr] md:gap-20">
        <div className="md:sticky md:top-32 md:self-start">
          <Words as="h2" text={c.heading} className="display text-[clamp(2.2rem,7.8vw,3.9rem)]" />
          <Rise delay={0.2}>
            <p className="muted mt-7 max-w-[26rem] font-text text-[1.26rem] leading-[1.55] sm:text-[1.36rem]">
              {c.intro}
            </p>
          </Rise>
          <Rise delay={0.35}>
            <p className="faint mt-8 font-sans text-[0.64rem] uppercase tracking-[0.3em]">
              {c.hint} · {seen.size}/{c.items.length}
            </p>
          </Rise>
        </div>

        <div>
          <ul className="hair-border border-t">
            {c.items.map((item, i) => {
              const isOpen = open.has(i);
              return (
                <li key={i} className="hair-border border-b">
                  <Rise delay={i * 0.07} distance={18} amount={0.3}>
                    <button
                      type="button"
                      onClick={() => toggle(i)}
                      aria-expanded={isOpen}
                      aria-controls={`promise-${i}`}
                      className="focus-ring group flex min-h-[76px] w-full items-center gap-5 py-5 text-left"
                    >
                      <span
                        className={cn(
                          "font-sans text-[0.68rem] tracking-[0.3em] transition-colors duration-500",
                          seen.has(i) ? "accent" : "faint",
                        )}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="display flex-1 text-[clamp(1.5rem,5.6vw,2.15rem)] italic leading-tight transition-transform duration-700 group-hover:translate-x-1.5">
                        {item.title}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "hair-border flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-transform duration-700",
                          isOpen && "rotate-[135deg]",
                        )}
                      >
                        <Plus size={15} strokeWidth={1.3} />
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`promise-${i}`}
                          key="body"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.8, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <p className="muted max-w-[32rem] pb-7 pl-[2.55rem] pr-4 font-text text-[1.22rem] leading-[1.58] sm:text-[1.3rem]">
                            {item.body}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Rise>
                </li>
              );
            })}
          </ul>

          <div className="min-h-[5.5rem] pt-8" aria-live="polite">
            <AnimatePresence>
              {allSeen && (
                <motion.p
                  key="after"
                  className="accent font-text text-[1.3rem] italic leading-snug"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.8, delay: 0.5, ease: EASE }}
                >
                  {c.afterAll}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </Section>
  );
}
