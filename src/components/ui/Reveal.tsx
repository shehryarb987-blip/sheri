"use client";

import { Fragment } from "react";
import { motion } from "framer-motion";
import { EASE } from "@/lib/stage";

type Tag = "p" | "h1" | "h2" | "h3" | "span";

interface WordsProps {
  text: string;
  as?: Tag;
  className?: string;
  delay?: number;
  /** Seconds between words. */
  stagger?: number;
  /** When set, plays on this flag instead of when scrolled into view. */
  play?: boolean;
}

/**
 * Text that rises word by word from behind its own baseline.
 * Screen readers get the sentence once, as a whole.
 */
export function Words({ text, as = "p", className, delay = 0, stagger = 0.05, play }: WordsProps) {
  const Component = motion[as];
  const controlled = play !== undefined;
  return (
    <Component
      className={className}
      initial="hidden"
      {...(controlled
        ? { animate: play ? "show" : "hidden" }
        : { whileInView: "show", viewport: { once: true, amount: 0.6 } })}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: stagger, delayChildren: delay } },
      }}
    >
      <span className="sr-only">{text}</span>
      {text.split(" ").map((word, i) => (
        <Fragment key={i}>
          <span aria-hidden="true" className="word-mask">
            <motion.span
              className="inline-block will-change-transform"
              variants={{
                hidden: { y: "118%" },
                show: { y: "0%", transition: { duration: 1.15, ease: EASE } },
              }}
            >
              {word}
            </motion.span>
          </span>{" "}
        </Fragment>
      ))}
    </Component>
  );
}

interface RiseProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  /** Pixels travelled while fading in. */
  distance?: number;
  amount?: number;
}

/** A soft fade-and-rise for whole blocks. */
export function Rise({ children, className, delay = 0, distance = 26, amount = 0.4 }: RiseProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 1.3, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
