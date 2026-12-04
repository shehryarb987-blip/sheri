"use client";

import { motion } from "framer-motion";
import { content } from "@/config/content";
import { audioEngine } from "@/lib/audio";
import { flash } from "@/lib/stage";
import { Words } from "@/components/ui/Reveal";

/**
 * The hinge of the whole story. Nothing here but one sentence — and the sky,
 * which turns from night to sunrise while she reads it.
 */
export default function Dawn() {
  return (
    <motion.section
      id="dawn"
      data-phase={0.74}
      className="tone-light relative flex min-h-[130svh] w-full items-center justify-center px-6 text-center"
      onViewportEnter={() => {
        flash(0.7);
        audioEngine.shimmer();
      }}
      viewport={{ once: true, amount: 0.55 }}
    >
      <Words
        as="h2"
        text={content.dawn.line}
        stagger={0.1}
        className="display max-w-[12ch] text-[clamp(3.1rem,13vw,8.5rem)] italic leading-[1.02]"
      />
    </motion.section>
  );
}
