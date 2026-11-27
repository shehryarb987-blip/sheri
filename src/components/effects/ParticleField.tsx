"use client";

import { useEffect, useRef } from "react";
import { glowSprite, runCanvas } from "@/lib/canvas";
import { clamp, rand } from "@/lib/animations";

interface Mote {
  x: number;
  y: number;
  z: number; // depth 0..1 — nearer motes are larger, brighter and faster
  r: number;
  vx: number;
  vy: number;
  px: number; // push velocity from the pointer
  py: number;
  alpha: number;
  twinkle: number;
  phase: number;
}

interface Props {
  /** Overall brightness, 0..1. Fades smoothly when changed. */
  intensity?: number;
  /** Increment to send the dust sweeping across the screen. */
  rushKey?: number;
  reduced?: boolean;
}

/**
 * The champagne-gold dust that drifts through the whole experience.
 * It lives above every chapter, reacts to the pointer / finger, and
 * rushes sideways during chapter transitions.
 */
export default function ParticleField({ intensity = 1, rushKey = 0, reduced = false }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ intensity, rush: 0 });

  useEffect(() => {
    live.current.intensity = intensity;
  }, [intensity]);

  useEffect(() => {
    if (rushKey > 0 && !reduced) live.current.rush = 1;
  }, [rushKey, reduced]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    const sprite = glowSprite("rgba(233, 205, 150, 1)");
    const pointer = { x: -9999, y: -9999 };
    let motes: Mote[] = [];
    let shown = 0;

    const make = (w: number, h: number): Mote => {
      const z = Math.pow(Math.random(), 2.2);
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        z,
        r: 0.35 + z * 1.9,
        vx: rand(-4, 4),
        vy: -rand(2, 9) * (0.4 + z),
        px: 0,
        py: 0,
        alpha: rand(0.25, 0.95),
        twinkle: rand(0.4, 1.6),
        phase: rand(0, Math.PI * 2),
      };
    };

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const onEnd = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") pointer.x = pointer.y = -9999;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    window.addEventListener("pointerup", onEnd, { passive: true });
    window.addEventListener("pointercancel", onEnd, { passive: true });

    const stop = runCanvas(canvas, {
      resize(w, h) {
        const density = w < 700 ? 420 : 820;
        const count = reduced ? 140 : clamp(Math.round((w * h) / density), 600, 2400);
        motes = Array.from({ length: count }, () => make(w, h));
      },
      frame(ctx, w, h, dt, t) {
        const state = live.current;
        shown += (state.intensity - shown) * Math.min(1, dt * 1.6);
        state.rush *= Math.max(0, 1 - dt * 0.85);
        if (state.rush < 0.002) state.rush = 0;
        const speed = reduced ? 0.15 : 1;

        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = "#E9CD96";

        for (const m of motes) {
          // Gentle repulsion from the pointer / finger.
          const dx = m.x - pointer.x;
          const dy = m.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 16900 && d2 > 1) {
            const d = Math.sqrt(d2);
            const force = (1 - d / 130) * 260 * dt;
            m.px += (dx / d) * force;
            m.py += (dy / d) * force;
          }
          m.px *= 0.94;
          m.py *= 0.94;

          const sway = Math.sin(t * m.twinkle * 0.6 + m.phase) * 5;
          m.x += (m.vx + sway + m.px + state.rush * (140 + m.z * 760)) * dt * speed;
          m.y += (m.vy + m.py - state.rush * 30 * m.z) * dt * speed;

          if (m.x > w + 6) m.x = -6;
          else if (m.x < -6) m.x = w + 6;
          if (m.y < -6) m.y = h + 6;
          else if (m.y > h + 6) m.y = -6;

          const flicker = 0.55 + 0.45 * Math.sin(t * m.twinkle + m.phase);
          const a = m.alpha * flicker * shown * (0.45 + m.z * 0.55);
          if (a < 0.01) continue;
          ctx.globalAlpha = a;
          if (m.r < 1.05) {
            const s = m.r * 1.5;
            ctx.fillRect(m.x, m.y, s, s);
          } else {
            const s = m.r * 5;
            ctx.drawImage(sprite, m.x - s / 2, m.y - s / 2, s, s);
          }
        }
        ctx.globalAlpha = 1;
      },
    });

    return () => {
      stop();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
    };
  }, [reduced]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 h-full w-full"
    />
  );
}
