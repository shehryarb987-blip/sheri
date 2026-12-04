"use client";

import { motion } from "framer-motion";
import { content } from "@/config/content";
import { EASE } from "@/lib/stage";
import Section from "@/components/ui/Section";

/** A letter on a sheet of morning light, signed by hand. */
export default function Letter() {
  const c = content.letter;

  return (
    <Section id="letter" phase={1} tone="light" label={c.label} number="07">
      <motion.article
        className="relative mx-auto max-w-[40rem] rounded-[1.6rem] border px-7 py-11 backdrop-blur-md sm:px-14 sm:py-16"
        style={{
          background: "var(--card)",
          borderColor: "var(--card-border)",
          boxShadow:
            "0 1px 0 rgba(255,255,255,0.7) inset, 0 40px 90px -40px rgba(120,50,70,0.38), 0 10px 30px -18px rgba(42,15,61,0.25)",
        }}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.25 }}
        variants={{
          hidden: { opacity: 0, y: 44 },
          show: {
            opacity: 1,
            y: 0,
            transition: { duration: 1.5, ease: EASE, staggerChildren: 0.42, delayChildren: 0.5 },
          },
        }}
      >
        <motion.p
          className="display text-[2.4rem] italic sm:text-[2.9rem]"
          variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}
          transition={{ duration: 1.3, ease: EASE }}
        >
          {c.greeting}
        </motion.p>

        {c.paragraphs.map((p, i) => (
          <motion.p
            key={i}
            className="mt-6 font-text text-[1.28rem] leading-[1.68] sm:text-[1.42rem]"
            variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}
            transition={{ duration: 1.3, ease: EASE }}
          >
            {p}
          </motion.p>
        ))}

        <motion.p
          className="muted mt-10 font-text text-[1.22rem] italic sm:text-[1.34rem]"
          variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
          transition={{ duration: 1.3 }}
        >
          {c.signOff}
        </motion.p>

        {/* the signature is revealed left to right, as if being written */}
        <motion.p
          className="accent -ml-1 mt-1 font-hand text-[4.2rem] leading-[1.1] sm:text-[5rem]"
          variants={{
            hidden: { clipPath: "inset(-20% 100% -20% 0%)" },
            show: { clipPath: "inset(-20% -10% -20% 0%)" },
          }}
          transition={{ duration: 2.4, ease: [0.5, 0, 0.3, 1] }}
        >
          {c.signature}
        </motion.p>
      </motion.article>
    </Section>
  );
}
