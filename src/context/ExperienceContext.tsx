"use client";

import { createContext, useContext } from "react";

export interface ExperienceAudio {
  started: boolean;
  muted: boolean;
  volume: number;
  start: () => void;
  toggleMute: () => void;
  setVolume: (v: number) => void;
}

export interface ExperienceState {
  chapter: number;
  /** Jump to a chapter (with the cinematic transition). */
  go: (chapter: number) => void;
  /** Advance to the following chapter. */
  next: () => void;
  /** Begin again from chapter one. Music keeps playing. */
  restart: () => void;
  /** Send the gold dust sweeping across the screen. */
  rush: () => void;
  /** True when the visitor prefers reduced motion. */
  reduced: boolean;
  audio: ExperienceAudio;
}

export const ExperienceContext = createContext<ExperienceState | null>(null);

export function useExperience() {
  const ctx = useContext(ExperienceContext);
  if (!ctx) throw new Error("useExperience must be used inside <Experience>");
  return ctx;
}
