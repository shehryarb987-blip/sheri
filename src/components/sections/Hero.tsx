"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { content } from "@/config/content";
import { EASE } from "@/lib/stage";
import { Words } from "@/components/ui/Reveal";

interface Props {
  opened: boolean;
  greeting: string;
}

/** Her name, alone, in the first light — the only thing on the screen that matters. */
export default function Hero({ opened, greeting }: Props) {
  const c = content.hero;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const nameY = useTransform(scrollYProgress, [0, 1], ["0%", "38%"]);
  const nameScale = useTransform(scrollYProgress, [0, 1], [1, 1.14]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section
      ref={ref}
      id="hina"
      data-phase={0}
      aria-label={content.to}
      className="tone-dark relative flex min-h-svh w-full flex-col items-center justify-center overflow-hidden px-6 text-center"
    >
      <motion.div style={{ opacity: fade }} className="flex flex-col items-center">
        <motion.p
          className="eyebrow !gap-0 before:!hidden"
          initial={{ opacity: 0, y: 10 }}
          animate={opened ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 1.6, delay: 1.5, ease: EASE }}
        >
          {greeting}
        </motion.p>

        <motion.div style={{ y: nameY, scale: nameScale }} className="will-change-transform">
          <motion.h1
            className="name-light display mt-2 px-[0.08em] pb-[0.12em] text-[clamp(6.4rem,min(33vw,38vh),21rem)] italic leading-[0.95]"
            style={{ filter: "drop-shadow(0 0 60px rgba(243,199,181,0.22))" }}
            initial={{ opacity: 0, clipPath: "inset(0% 0% 100% 0%)", y: 60 }}
            animate={opened ? { opacity: 1, clipPath: "inset(-10% -10% -10% -10%)", y: 0 } : undefined}
            transition={{ duration: 2.4, delay: 1.9, ease: EASE }}
          >
            {content.to}
          </motion.h1>
        </motion.div>

        <motion.div
          aria-hidden="true"
          className="hair mt-3 h-px w-24"
          initial={{ scaleX: 0 }}
          animate={opened ? { scaleX: 1 } : undefined}
          transition={{ duration: 1.8, delay: 3.3, ease: EASE }}
        />

        <Words
          play={opened}
          delay={3.6}
          stagger={0.07}
          text={c.line}
          className="mt-8 max-w-[19rem] font-text text-[1.45rem] italic leading-[1.4] text-pearl/90 sm:max-w-[30rem] sm:text-[1.8rem]"
        />

        <motion.p
          className="mt-5 font-hand text-[2.3rem] leading-none text-blush"
          initial={{ opacity: 0, clipPath: "inset(-20% 100% -20% 0%)" }}
          animate={opened ? { opacity: 1, clipPath: "inset(-20% -5% -20% 0%)" } : undefined}
          transition={{ duration: 1.8, delay: 5.2, ease: EASE }}
        >
          {c.signature}
        </motion.p>
      </motion.div>

      <motion.div
        className="absolute inset-x-0 [@media(max-height:700px)]:hidden"
        style={{ bottom: "max(1.6rem, env(safe-area-inset-bottom))", opacity: fade }}
        aria-hidden="true"
      >
        <motion.div
          className="faint flex flex-col items-center gap-3"
          initial={{ opacity: 0 }}
          animate={opened ? { opacity: 1 } : undefined}
          transition={{ duration: 1.6, delay: 6.2 }}
        >
          <span className="font-sans text-[0.6rem] uppercase tracking-[0.36em]">{c.scrollCue}</span>
          <span className="relative block h-12 w-px overflow-hidden bg-pearl/15">
            <span className="drift-down absolute inset-0 bg-pearl/80" />
          </span>
        </motion.div>
      </motion.div>
    </section>
  );
}
