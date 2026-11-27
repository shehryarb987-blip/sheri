"use client";

import { forwardRef } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/hooks";

type Variant = "outline" | "solid" | "ghost";

interface Props extends Omit<HTMLMotionProps<"button">, "children"> {
  variant?: Variant;
  children: React.ReactNode;
}

const styles: Record<Variant, string> = {
  outline:
    "border border-gold/70 text-gold-light bg-midnight/30 backdrop-blur-[2px] hover:bg-gold/10 hover:border-gold shadow-[0_0_30px_rgba(212,175,114,0.12)]",
  solid:
    "btn-sheen border border-gold-light/60 text-wine-deep font-medium bg-[linear-gradient(135deg,#f3ddae_0%,#d4af72_45%,#b8925a_100%)] shadow-[0_0_44px_rgba(212,175,114,0.4),0_12px_30px_-10px_rgba(0,0,0,0.8)] hover:shadow-[0_0_64px_rgba(212,175,114,0.6),0_12px_30px_-10px_rgba(0,0,0,0.8)]",
  ghost:
    "border border-ivory/25 text-ivory/80 bg-midnight/25 hover:border-ivory/50 hover:text-ivory",
};

/** The one button used across the experience: large, legible and touch-friendly. */
const GoldButton = forwardRef<HTMLButtonElement, Props>(function GoldButton(
  { variant = "outline", className, children, ...rest },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      type="button"
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
      className={cn(
        "relative inline-flex min-h-[54px] select-none items-center justify-center overflow-hidden rounded-full px-8 py-3.5",
        "font-sans text-[0.78rem] uppercase tracking-[0.28em] transition-[background-color,border-color,box-shadow,color] duration-500",
        "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-light",
        styles[variant],
        className,
      )}
      {...rest}
    >
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
});

export default GoldButton;
