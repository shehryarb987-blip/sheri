"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

interface Props {
  /** Increment to play the transition. */
  trigger: number;
  reduced?: boolean;
}

/**
 * The premium veil between chapters: a bloom of warm gold light and a thin
 * horizon line that sweeps open, timed to the chapter cross-fade.
 */
export default function TransitionOverlay({ trigger, reduced = false }: Props) {
  const bloom = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (trigger === 0 || !bloom.current || !line.current) return;
    const tl = gsap.timeline();
    if (reduced) {
      tl.fromTo(bloom.current, { opacity: 0, scale: 1 }, { opacity: 0.35, duration: 0.6 }).to(
        bloom.current,
        { opacity: 0, duration: 1 },
      );
    } else {
      tl.fromTo(
        bloom.current,
        { opacity: 0, scale: 0.45 },
        { opacity: 0.75, scale: 1.05, duration: 1.05, ease: "power2.inOut" },
      )
        .to(bloom.current, { opacity: 0, scale: 1.7, duration: 1.7, ease: "power2.out" })
        .fromTo(
          line.current,
          { opacity: 0, scaleX: 0 },
          { opacity: 0.9, scaleX: 1, duration: 1, ease: "power3.inOut" },
          0.1,
        )
        .to(line.current, { opacity: 0, duration: 1.1, ease: "power2.out" }, 1.15);
    }
    return () => {
      tl.kill();
    };
  }, [trigger, reduced]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      <div
        ref={bloom}
        className="absolute left-1/2 top-1/2 h-[150vmax] w-[150vmax] -translate-x-1/2 -translate-y-1/2 opacity-0"
        style={{
          background:
            "radial-gradient(closest-side, rgba(243,221,174,0.5), rgba(212,175,114,0.2) 38%, transparent 70%)",
        }}
      />
      <div
        ref={line}
        className="absolute left-0 top-1/2 h-px w-full opacity-0"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(243,221,174,0.9) 35%, #fff6df 50%, rgba(243,221,174,0.9) 65%, transparent)",
          boxShadow: "0 0 24px rgba(243,221,174,0.7)",
        }}
      />
    </div>
  );
}
