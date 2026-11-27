"use client";

import { Fragment } from "react";
import { motion } from "framer-motion";
import { staggerChild, staggerParent } from "@/lib/animations";

interface Props {
  text: string;
  className?: string;
  /** Seconds between words. */
  stagger?: number;
  delay?: number;
  /** Words to render in gold (case-insensitive, punctuation ignored). */
  highlight?: string;
  as?: "p" | "h1" | "h2" | "h3";
}

/**
 * A cinematic word-by-word reveal. The full sentence is exposed to screen
 * readers as one label so it is read naturally rather than word by word.
 */
export default function RevealText({
  text,
  className,
  stagger = 0.11,
  delay = 0,
  highlight,
  as = "p",
}: Props) {
  const Tag = motion[as];
  const words = text.split(" ");
  const target = highlight?.toLowerCase();

  return (
    <Tag
      className={className}
      variants={staggerParent(stagger, delay)}
      initial="hidden"
      animate="visible"
      exit="exit"
      aria-label={text}
    >
      {words.map((word, i) => {
        const isHighlight = !!target && word.toLowerCase().replace(/[^\p{L}]/gu, "") === target;
        return (
          <Fragment key={i}>
            <motion.span
              aria-hidden="true"
              variants={staggerChild}
              className={isHighlight ? "gold-foil inline-block italic" : "inline-block"}
            >
              {word}
            </motion.span>
            {i < words.length - 1 ? " " : null}
          </Fragment>
        );
      })}
    </Tag>
  );
}
