"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play, SlidersHorizontal } from "lucide-react";
import { content } from "@/config/content";
import { EASE, cn } from "@/lib/stage";

export interface SoundState {
  /** True once the music has been started by a tap. */
  started: boolean;
  playing: boolean;
  volume: number;
  toggle: () => void;
  setVolume: (v: number) => void;
}

/**
 * Play / pause for the score, with a small living equaliser while it plays and
 * an expandable volume slider. Its colour follows the time of day.
 */
export default function SoundControl({ sound }: { sound: SoundState }) {
  const [open, setOpen] = useState(false);
  const label = sound.playing ? content.sound.pause : content.sound.play;

  return (
    <div className="flex items-center">
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="slider"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 112, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="overflow-hidden"
          >
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(sound.volume * 100)}
              onChange={(e) => sound.setVolume(Number(e.target.value) / 100)}
              aria-label={content.sound.volume}
              className="volume w-[96px]"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={content.sound.volume}
        aria-expanded={open}
        className="focus-ring flex h-11 w-9 items-center justify-center rounded-full opacity-70 transition-opacity hover:opacity-100"
      >
        <SlidersHorizontal size={15} strokeWidth={1.4} aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={sound.toggle}
        aria-label={label}
        aria-pressed={sound.playing}
        title={label}
        className="focus-ring flex h-11 items-center gap-2.5 rounded-full border border-current/25 pl-3.5 pr-3 transition-colors hover:border-current/60"
      >
        {/* three bars that move only while the music is playing */}
        <span aria-hidden="true" className="flex h-3.5 items-end gap-[3px]">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={cn("eq-bar w-px bg-current", sound.playing && "eq-live")}
              style={{ animationDelay: `${i * -0.37}s` }}
            />
          ))}
        </span>
        {sound.playing ? (
          <Pause size={14} strokeWidth={1.4} aria-hidden="true" />
        ) : (
          <Play size={14} strokeWidth={1.4} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
