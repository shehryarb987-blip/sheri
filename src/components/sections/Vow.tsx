"use client";

import { motion } from "framer-motion";
import { content } from "@/config/content";
import { EASE } from "@/lib/stage";
import Section from "@/components/ui/Section";
import { Rise, Words } from "@/components/ui/Reveal";

/** The centre of everything: three words, set as large as the screen allows. */
export default function Vow() {
  const c = content.vow;

  return (
    <Section id="vow" phase={0.95} tone="light" label={c.label} number="06" innerClassName="text-center">
      <Words
        as="h2"
        text={c.headline}
        stagger={0.16}
        className="display text-[clamp(3.6rem,16.5vw,11.5rem)] italic leading-[0.98]"
      />

      <div className="mt-9 space-y-1.5 md:mt-12">
        {c.lines.map((line, i) => (
          <Rise key={i} delay={0.5 + i * 0.35} distance={14}>
            <p className="font-text text-[1.4rem] leading-snug sm:text-[1.75rem]">{line}</p>
          </Rise>
        ))}
      </div>

      {/* the four things he is promising, lit one after another */}
      <motion.ul
        className="mx-auto mt-16 grid max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-2xl md:mt-20 md:grid-cols-4"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.6 }}
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.32, delayChildren: 0.2 } } }}
      >
        {c.pillars.map((pillar, i) => (
          <motion.li
            key={i}
            className="relative px-3 py-7"
            style={{ background: "var(--card)" }}
            variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}
            transition={{ duration: 1.1, ease: EASE }}
          >
            <motion.span
              aria-hidden="true"
              className="absolute inset-x-5 top-0 h-px origin-left bg-[var(--accent)]"
              variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1 } }}
              transition={{ duration: 1.4, ease: EASE }}
            />
            <span className="accent block font-sans text-[0.6rem] tracking-[0.3em]">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="display mt-2 block text-[1.3rem] italic sm:text-[1.45rem]">{pillar}</span>
          </motion.li>
        ))}
      </motion.ul>

      <Rise delay={0.2} className="mx-auto mt-14 max-w-[38rem] md:mt-16">
        <p className="font-text text-[1.42rem] leading-[1.5] sm:text-[1.7rem]">{c.statement}</p>
      </Rise>
    </Section>
  );
}
