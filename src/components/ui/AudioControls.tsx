"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SlidersHorizontal, Volume2, VolumeX } from "lucide-react";
import { content } from "@/config/content";
import { useExperience } from "@/context/ExperienceContext";

/** Always-visible music toggle with an expandable volume slider. */
export default function AudioControls() {
  const { audio } = useExperience();
  const [open, setOpen] = useState(false);
  const silent = audio.muted || !audio.started;
  const label = silent ? content.audio.unmute : content.audio.mute;

  const toggle = () => {
    if (!audio.started) audio.start();
    else audio.toggleMute();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.2, delay: 0.6 }}
      className="absolute z-40 flex items-center rounded-full border border-gold/30 bg-midnight/55 backdrop-blur-md"
      style={{
        top: "max(0.9rem, env(safe-area-inset-top))",
        right: "max(0.9rem, env(safe-area-inset-right))",
      }}
    >
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="slider"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 132, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(audio.volume * 100)}
              onChange={(e) => audio.setVolume(Number(e.target.value) / 100)}
              aria-label={content.audio.volume}
              className="volume-range ml-4 w-[108px]"
              style={{ "--fill": `${Math.round(audio.volume * 100)}%` } as React.CSSProperties}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={content.audio.volume}
        aria-expanded={open}
        className="flex h-11 w-10 items-center justify-center rounded-full text-gold/80 transition-colors hover:text-gold-light focus-visible:outline-2 focus-visible:outline-gold-light"
      >
        <SlidersHorizontal size={15} strokeWidth={1.5} aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        aria-pressed={!silent}
        title={label}
        className="flex h-11 w-11 items-center justify-center rounded-full text-gold transition-colors hover:text-gold-light focus-visible:outline-2 focus-visible:outline-gold-light"
      >
        {silent ? (
          <VolumeX size={18} strokeWidth={1.5} aria-hidden="true" />
        ) : (
          <Volume2 size={18} strokeWidth={1.5} aria-hidden="true" />
        )}
      </button>
    </motion.div>
  );
}
