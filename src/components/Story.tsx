"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion, useScroll } from "framer-motion";
import { content } from "@/config/content";
import { audioEngine } from "@/lib/audio";
import { flash, smooth, stage } from "@/lib/stage";

import SilkLight from "@/components/background/SilkLight";
import Cursor from "@/components/ui/Cursor";
import SoundControl, { type SoundState } from "@/components/ui/SoundControl";

import Opening from "@/components/sections/Opening";
import Hero from "@/components/sections/Hero";
import Before from "@/components/sections/Before";
import NameMeaning from "@/components/sections/NameMeaning";
import Facets from "@/components/sections/Facets";
import Promises from "@/components/sections/Promises";
import Dawn from "@/components/sections/Dawn";
import Seasons from "@/components/sections/Seasons";
import Vow from "@/components/sections/Vow";
import Letter from "@/components/sections/Letter";
import Closing from "@/components/sections/Closing";

/** How much of the screen, either side of a section boundary, the colours blend across. */
const BLEND = 0.38;

function greetingFor(hour: number) {
  const g = content.hero.greetings;
  if (hour >= 5 && hour < 12) return g.morning;
  if (hour >= 12 && hour < 17) return g.afternoon;
  return g.evening;
}

export default function Story() {
  const reduced = useReducedMotion() ?? false;
  const [opened, setOpened] = useState(false);
  const [greeting, setGreeting] = useState(content.hero.greetings.evening);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolumeState] = useState(0.55);
  const { scrollYProgress } = useScroll();

  // Always begin at the beginning, even after a refresh half-way down.
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("locked", !opened);
  }, [opened]);

  // Scroll → time of day. Each section holds its own phase and blends into its neighbours.
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-phase]"));
    let raf = 0;

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const mid = vh / 2;
      const band = vh * BLEND;
      let phase = Number(sections[0]?.dataset.phase ?? 0);

      for (let i = 0; i < sections.length; i++) {
        const rect = sections[i].getBoundingClientRect();
        if (mid < rect.top || mid >= rect.bottom) continue;
        const here = Number(sections[i].dataset.phase);
        phase = here;
        const next = sections[i + 1];
        const prev = sections[i - 1];
        if (next && rect.bottom - mid < band) {
          const k = 0.5 * (1 - (rect.bottom - mid) / band);
          phase = here + (Number(next.dataset.phase) - here) * smooth(k);
        } else if (prev && mid - rect.top < band) {
          const k = 0.5 + (0.5 * (mid - rect.top)) / band;
          const before = Number(prev.dataset.phase);
          phase = before + (here - before) * smooth(k);
        }
        break;
      }

      stage.target = phase;
      document.documentElement.classList.toggle("dawn", phase > 0.66);
      // The orchestra follows the light: the further into morning, the fuller it plays.
      audioEngine.setJourney(phase);
    };

    const request = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, []);

  // Always called from a tap or key press — browsers only allow music to begin that way.
  const start = useCallback(() => {
    audioEngine.start();
    setStarted(audioEngine.started);
    setPlaying(audioEngine.started);
  }, []);

  const toggle = useCallback(() => {
    if (!audioEngine.started) {
      start();
      return;
    }
    const next = !playing;
    audioEngine.setPlaying(next);
    setPlaying(next);
  }, [playing, start]);

  const setVolume = useCallback((v: number) => {
    audioEngine.setVolume(v);
    setVolumeState(v);
  }, []);

  // Runs inside her tap, which is what allows iPhone Safari to start the music.
  const open = useCallback(() => {
    start();
    setGreeting(greetingFor(new Date().getHours()));
    setOpened(true);
    flash(0.9);
  }, [start]);

  const sound: SoundState = { started, playing, volume, toggle, setVolume };

  return (
    <MotionConfig reducedMotion="user">
      <SilkLight reduced={reduced} />

      <AnimatePresence>
        {opened && (
          <motion.header
            key="bar"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.6, delay: 2.2 }}
            className="pointer-events-none fixed inset-x-0 top-0 z-40 text-[var(--ui)] transition-colors duration-1000"
          >
            {/* a soft veil so the wordmark never tangles with the text scrolling beneath it */}
            <div aria-hidden="true" className="veil veil-night" />
            <div aria-hidden="true" className="veil veil-day" />
            <motion.div
              aria-hidden="true"
              className="h-px origin-left bg-current opacity-70"
              style={{ scaleX: scrollYProgress }}
            />
            <div
              className="flex items-center justify-between"
              style={{
                paddingTop: "max(0.6rem, env(safe-area-inset-top))",
                paddingLeft: "max(1.25rem, env(safe-area-inset-left))",
                paddingRight: "max(0.6rem, env(safe-area-inset-right))",
              }}
            >
              <span className="font-display text-[1.05rem] italic tracking-wide" aria-hidden="true">
                {content.monogram}
              </span>
              <div className="pointer-events-auto">
                <SoundControl sound={sound} />
              </div>
            </div>
          </motion.header>
        )}
      </AnimatePresence>

      {/* `inert` keeps keyboard and screen-reader focus on the opening until it has been opened */}
      <main inert={!opened}>
        <Hero opened={opened} greeting={greeting} />
        <Before />
        <NameMeaning />
        <Facets />
        <Promises />
        <Dawn />
        <Seasons />
        <Vow />
        <Letter />
        <Closing />
      </main>

      <Opening onOpen={open} reduced={reduced} />
      <Cursor />
    </MotionConfig>
  );
}
