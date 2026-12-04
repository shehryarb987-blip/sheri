"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { content } from "@/config/content";
import { EASE, cn } from "@/lib/stage";
import Section from "@/components/ui/Section";
import { Words } from "@/components/ui/Reveal";

/**
 * A lifetime drawn as one line. The line grows as she scrolls and a small sun
 * travels down it, passing each season of a life he intends to spend beside her.
 */
export default function Seasons() {
  const c = content.seasons;
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 72%", "end 58%"] });
  const grown = useSpring(scrollYProgress, { stiffness: 70, damping: 22, mass: 0.6 });
  const sunTop = useTransform(grown, (v) => `${v * 100}%`);

  return (
    <Section id="seasons" phase={0.88} tone="light" label={c.label} number="05">
      <Words as="h2" text={c.heading} className="display max-w-[14ch] text-[clamp(2.4rem,8.6vw,4.8rem)]" />

      <ol ref={ref} className="relative mt-16 md:mt-24">
        {/* the line of a life: faint track, drawn progress, and the sun */}
        <div
          aria-hidden="true"
          className="absolute bottom-3 left-[7px] top-3 w-px md:left-1/2 md:-translate-x-1/2"
        >
          <div className="hair absolute inset-0" />
          <motion.div
            className="absolute inset-0 origin-top bg-[var(--accent)]"
            style={{ scaleY: grown }}
          />
          <motion.div
            className="absolute left-1/2 h-[15px] w-[15px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent)]"
            style={{ top: sunTop, boxShadow: "0 0 0 6px rgba(168,71,44,0.14), 0 0 34px 10px rgba(238,146,122,0.55)" }}
          />
        </div>

        {c.items.map((item, i) => {
          const right = i % 2 === 1;
          return (
            <motion.li
              key={i}
              className={cn(
                "relative pb-16 pl-11 last:pb-0 md:w-1/2 md:pb-24 md:pl-0",
                right ? "md:ml-auto md:pl-16" : "md:pr-16 md:text-right",
              )}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.55 }}
              transition={{ duration: 1.3, ease: EASE }}
            >
              <p className="faint font-sans text-[0.64rem] uppercase tracking-[0.32em]">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="display mt-2 text-[clamp(1.95rem,7vw,3rem)] italic">{item.title}</h3>
              <p
                className={cn(
                  "muted mt-4 max-w-[27rem] font-text text-[1.24rem] leading-[1.56] sm:text-[1.34rem]",
                  !right && "md:ml-auto",
                )}
              >
                {item.body}
              </p>
            </motion.li>
          );
        })}
      </ol>
    </Section>
  );
}
