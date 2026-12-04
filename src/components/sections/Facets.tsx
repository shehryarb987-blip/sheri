"use client";

import { motion } from "framer-motion";
import { content } from "@/config/content";
import { EASE } from "@/lib/stage";
import Section from "@/components/ui/Section";
import { Words } from "@/components/ui/Reveal";

/** Four names he has for her, set like the entries of a small private dictionary. */
export default function Facets() {
  const c = content.facets;

  return (
    <Section id="facets" phase={0.38} tone="dark" label={c.label} number="03">
      <Words
        as="h2"
        text={c.heading}
        className="display max-w-[18ch] text-[clamp(2.1rem,7.4vw,4rem)]"
      />

      <ol className="mt-16 grid gap-x-16 md:mt-24 md:grid-cols-2">
        {c.items.map((item, i) => (
          <motion.li
            key={i}
            className="group relative py-9 md:py-11"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.5 }}
          >
            {/* the rule above each entry draws itself in */}
            <motion.span
              aria-hidden="true"
              className="hair absolute inset-x-0 top-0 h-px origin-left"
              variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1 } }}
              transition={{ duration: 1.5, ease: EASE }}
            />
            <motion.div
              variants={{ hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0 } }}
              transition={{ duration: 1.3, delay: 0.2, ease: EASE }}
            >
              <div className="flex items-baseline gap-5">
                <span className="faint font-sans text-[0.68rem] tracking-[0.3em]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="display text-[clamp(2.2rem,8vw,3.3rem)] italic transition-colors duration-700 group-hover:text-[var(--accent)]">
                  {item.title}
                </h3>
              </div>
              <p className="muted mt-4 max-w-[30rem] pl-[2.55rem] font-text text-[1.22rem] leading-[1.55] sm:text-[1.32rem]">
                {item.body}
              </p>
            </motion.div>
          </motion.li>
        ))}
      </ol>
    </Section>
  );
}
