"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { content } from "@/config/content";
import { chapterVariants } from "@/lib/animations";
import { cn } from "@/lib/hooks";

interface Props {
  index: number;
  /** Full-bleed layers rendered behind the content (gradients, canvases). */
  background?: React.ReactNode;
  /** Full-bleed layers rendered above the content (overlays, light). */
  foreground?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
}

/**
 * The frame every chapter sits in: handles the cinematic enter / exit,
 * iPhone safe areas, vertical centring, and scrolling when content is tall.
 */
export default function ChapterShell({
  index,
  background,
  foreground,
  className,
  children,
  onClick,
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const meta = content.chapters[index];

  // Move focus to the new chapter so keyboard and screen-reader users follow along.
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);

  return (
    <motion.section
      ref={ref}
      tabIndex={-1}
      aria-label={`Chapter ${meta.numeral}: ${meta.title}`}
      variants={chapterVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      onClick={onClick}
      className="absolute inset-0 z-10 overflow-hidden outline-none"
      // `clip` (unlike `hidden`) can never be scrolled by focus changes; older Safari falls back to the class.
      style={{ overflow: "clip" }}
    >
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        {background}
      </div>
      <div className="scroll-soft relative z-10 h-full w-full">
        <div
          className={cn(
            "safe-pad mx-auto flex min-h-full w-full flex-col items-center justify-center overflow-x-clip text-center",
            className,
          )}
        >
          {children}
        </div>
      </div>
      {foreground}
    </motion.section>
  );
}
