"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, useReducedMotion } from "framer-motion";
import { ExperienceContext, type ExperienceState } from "@/context/ExperienceContext";
import { audioEngine } from "@/lib/audio";
import { clamp } from "@/lib/animations";
import { CHAPTER_COUNT } from "@/types";

import ParticleField from "@/components/effects/ParticleField";
import AudioControls from "@/components/ui/AudioControls";
import ChapterMark from "@/components/ui/ChapterMark";
import CustomCursor from "@/components/ui/CustomCursor";
import LoadingScreen from "@/components/ui/LoadingScreen";
import TransitionOverlay from "@/components/ui/TransitionOverlay";

import ChapterOne from "@/components/chapters/ChapterOne";
import ChapterTwo from "@/components/chapters/ChapterTwo";
import ChapterThree from "@/components/chapters/ChapterThree";
import ChapterFour from "@/components/chapters/ChapterFour";
import ChapterFive from "@/components/chapters/ChapterFive";
import ChapterSix from "@/components/chapters/ChapterSix";
import ChapterSeven from "@/components/chapters/ChapterSeven";
import ChapterEight from "@/components/chapters/ChapterEight";
import ChapterNine from "@/components/chapters/ChapterNine";

const CHAPTERS = [
  ChapterOne,
  ChapterTwo,
  ChapterThree,
  ChapterFour,
  ChapterFive,
  ChapterSix,
  ChapterSeven,
  ChapterEight,
  ChapterNine,
];

/** Per-chapter direction: how bright the gold dust is, and how full the piano plays. */
const DUST = [1, 0.5, 0.3, 0.55, 0.4, 0.8, 0.9, 0.18, 0.7];
const MUSIC: Array<0 | 1 | 2> = [0, 0, 1, 1, 0, 1, 2, 1, 1];
const DUCK = [1, 1, 1, 1, 0.3, 1, 1, 1, 1];

export default function Experience() {
  const reduced = useReducedMotion() ?? false;
  const [loaded, setLoaded] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [run, setRun] = useState(0);
  const [rushKey, setRushKey] = useState(0);
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolumeState] = useState(0.75);

  useEffect(() => {
    audioEngine.setIntensity(MUSIC[chapter]);
    audioEngine.setDuck(DUCK[chapter]);
  }, [chapter, started]);

  const rush = useCallback(() => setRushKey((k) => k + 1), []);

  const go = useCallback((target: number) => {
    setRushKey((k) => k + 1);
    setChapter(clamp(target, 0, CHAPTER_COUNT - 1));
  }, []);

  const next = useCallback(() => {
    setRushKey((k) => k + 1);
    setChapter((c) => Math.min(CHAPTER_COUNT - 1, c + 1));
  }, []);

  const restart = useCallback(() => {
    setRushKey((k) => k + 1);
    setRun((r) => r + 1);
    setChapter(0);
  }, []);

  const start = useCallback(() => {
    audioEngine.start();
    setStarted(audioEngine.started);
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      audioEngine.setMuted(!m);
      return !m;
    });
  }, []);

  const setVolume = useCallback((v: number) => {
    audioEngine.setVolume(v);
    setVolumeState(v);
    if (v > 0) {
      audioEngine.setMuted(false);
      setMuted(false);
    }
  }, []);

  const finishLoading = useCallback(() => {
    // Optional deep link for previewing a single chapter: /?c=6 opens chapter six.
    const requested = Number(new URLSearchParams(window.location.search).get("c"));
    if (Number.isInteger(requested) && requested >= 1 && requested <= CHAPTER_COUNT) {
      setChapter(requested - 1);
    }
    setLoaded(true);
  }, []);

  const value = useMemo<ExperienceState>(
    () => ({
      chapter,
      go,
      next,
      restart,
      rush,
      reduced,
      audio: { started, muted, volume, start, toggleMute, setVolume },
    }),
    [chapter, go, next, restart, rush, reduced, started, muted, volume, start, toggleMute, setVolume],
  );

  const Current = CHAPTERS[chapter];

  return (
    <ExperienceContext.Provider value={value}>
      <MotionConfig reducedMotion="user">
        <main className="fixed inset-0 overflow-hidden bg-midnight text-ivory">
          <AnimatePresence mode="wait">
            {loaded && <Current key={`${run}-${chapter}`} />}
          </AnimatePresence>

          <ParticleField
            intensity={loaded ? DUST[chapter] : 0}
            rushKey={rushKey}
            reduced={reduced}
          />
          <div aria-hidden="true" className="film-grain pointer-events-none absolute inset-0 z-20" />
          <TransitionOverlay trigger={rushKey} reduced={reduced} />

          <ChapterMark chapter={loaded ? chapter : 0} />
          <AnimatePresence>{loaded && (chapter > 0 || started) && <AudioControls key="audio" />}</AnimatePresence>

          <AnimatePresence>
            {!loaded && <LoadingScreen key="loading" onDone={finishLoading} />}
          </AnimatePresence>
          <CustomCursor />
        </main>
      </MotionConfig>
    </ExperienceContext.Provider>
  );
}
