"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { gsap } from "@/lib/gsap";
import { content } from "@/config/content";
import { useExperience } from "@/context/ExperienceContext";
import { audioEngine } from "@/lib/audio";
import { CHAPTER } from "@/types";
import ChapterShell from "@/components/ui/ChapterShell";
import RevealText from "@/components/ui/RevealText";

type Phase = "dark" | "count" | "ask" | "light";

/** Chapter V — the room darkens, a heartbeat, a countdown, and then light. */
export default function ChapterFive() {
  const { next, reduced } = useExperience();
  const c = content.moment;
  const [phase, setPhase] = useState<Phase>("dark");
  const [digit, setDigit] = useState("");
  const digitRef = useRef<HTMLSpanElement>(null);
  const nextRef = useRef(next);

  useEffect(() => {
    nextRef.current = next;
  }, [next]);

  useEffect(() => {
    audioEngine.startHeartbeat();
    const el = digitRef.current;
    const tl = gsap.timeline({ delay: 2.6 });

    tl.call(() => setPhase("count"));
    content.moment.countdown.forEach((value) => {
      tl.call(() => {
        setDigit(value);
        audioEngine.chime(68);
      });
      if (el) {
        tl.fromTo(
          el,
          { opacity: 0, scale: reduced ? 1 : 0.55 },
          { opacity: 1, scale: 1, duration: 0.55, ease: "power3.out" },
        ).to(
          el,
          { opacity: 0, scale: reduced ? 1 : 1.5, duration: 0.75, ease: "power2.in" },
          "+=0.55",
        );
      } else {
        tl.to({}, { duration: 1.85 });
      }
    });
    tl.call(() => setPhase("ask"), undefined, "+=0.5");
    tl.call(
      () => {
        setPhase("light");
        audioEngine.shimmer();
      },
      undefined,
      "+=5.6",
    );
    tl.call(() => nextRef.current(), undefined, "+=1.9");

    return () => {
      tl.kill();
      audioEngine.stopHeartbeat();
    };
  }, [reduced]);

  return (
    <ChapterShell
      index={CHAPTER.MOMENT}
      background={
        <>
          <div className="absolute inset-0 bg-[#030203]" />
          <div className="absolute left-1/2 top-1/2 h-[92vmin] w-[92vmin] -translate-x-1/2 -translate-y-1/2">
            <div
              className="heartbeat h-full w-full rounded-full"
              style={{
                background:
                  "radial-gradient(closest-side, rgba(139,21,56,0.5), rgba(139,21,56,0.14) 50%, transparent 72%)",
              }}
            />
          </div>
          <div className="absolute left-1/2 top-1/2 h-[58vmin] w-[58vmin] -translate-x-1/2 -translate-y-1/2">
            <div className="heartbeat h-full w-full rounded-full border border-gold/40" />
          </div>
          <div className="vignette absolute inset-0" />
        </>
      }
      foreground={
        phase === "light" ? (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 z-20 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background:
                "radial-gradient(closest-side, #fffaf0 0%, #f3ddae 35%, rgba(212,175,114,0.55) 62%, transparent 100%)",
            }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: reduced ? 20 : 34, opacity: 1 }}
            transition={{ duration: 1.9, ease: [0.6, 0, 0.3, 1] }}
          />
        ) : null
      }
    >
      <div className="relative flex min-h-[18rem] w-full items-center justify-center">
        <span
          role="timer"
          aria-live="assertive"
          className="absolute inset-0 flex items-center justify-center"
          style={{ visibility: phase === "count" ? "visible" : "hidden" }}
        >
          <span
            ref={digitRef}
            className="gold-foil inline-block font-serif text-[clamp(8rem,44vw,17rem)] font-light leading-none opacity-0"
          >
            {digit}
          </span>
        </span>

        {(phase === "ask" || phase === "light") && (
          <RevealText
            as="h2"
            text={c.line}
            stagger={0.2}
            delay={0.3}
            className="max-w-[19rem] font-serif text-[clamp(2rem,8.4vw,3.6rem)] font-light italic leading-[1.2] text-ivory sm:max-w-[36rem]"
          />
        )}
      </div>
    </ChapterShell>
  );
}
