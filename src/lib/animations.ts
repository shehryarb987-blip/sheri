import type { Transition, Variants } from "framer-motion";

/** Shared easing curves so every movement in the experience feels related. */
export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];

/** Chapter-level "camera" transition: a slow push-in on enter, pull-back on exit. */
export const chapterVariants: Variants = {
  initial: { opacity: 0, scale: 1.05 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { duration: 1.8, ease: EASE_OUT },
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    transition: { duration: 1.1, ease: EASE_IN_OUT },
  },
};

export const slow = (delay = 0, duration = 1.6): Transition => ({
  duration,
  delay,
  ease: EASE_OUT,
});

/** Soft rise used for most lines of text. */
export const riseVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: slow(0, 1.6) },
  exit: { opacity: 0, y: -12, transition: { duration: 1, ease: EASE_IN_OUT } },
};

/** Parent / child pair for word-by-word and letter-by-letter reveals. */
export const staggerParent = (stagger = 0.09, delayChildren = 0): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger, delayChildren } },
  exit: { opacity: 0, transition: { duration: 1, ease: EASE_IN_OUT } },
});

export const staggerChild: Variants = {
  hidden: { opacity: 0, y: "0.5em" },
  visible: { opacity: 1, y: 0, transition: slow(0, 1.3) },
};

export const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

export const rand = (min: number, max: number) => min + Math.random() * (max - min);
