"use client";

import { useEffect, useRef } from "react";
import { runCanvas } from "@/lib/canvas";
import { rand } from "@/lib/animations";

interface Rocket {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  color: string;
  heart: boolean;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  span: number;
  color: string;
  size: number;
}

interface Confetto {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  spin: number;
  flip: number;
  flipSpeed: number;
  color: string;
}

const FIREWORK_COLORS = ["#D4AF72", "#F3DDAE", "#F7F0E6", "#E9C98A", "#C2314F"];
const CONFETTI_COLORS = ["#D4AF72", "#E9D3A6", "#B8925A", "#F7F0E6", "#F3DDAE", "#8B1538"];

interface Props {
  /** Increment to fire a fresh salvo and a new shower of confetti. */
  burstKey?: number;
  reduced?: boolean;
}

/** Fireworks (with light trails) on one canvas, champagne confetti on another. */
export default function Celebration({ burstKey = 0, reduced = false }: Props) {
  const fireRef = useRef<HTMLCanvasElement>(null);
  const confettiRef = useRef<HTMLCanvasElement>(null);
  const signal = useRef({ salvo: 0, shower: 0 });

  useEffect(() => {
    signal.current.salvo += 1;
    signal.current.shower += 1;
  }, [burstKey]);

  // ------------------------------------------------------------ fireworks
  useEffect(() => {
    const canvas = fireRef.current;
    if (!canvas || reduced) return;
    let rockets: Rocket[] = [];
    let sparks: Spark[] = [];
    let clock = 0;
    let nextLaunch = 0.2;
    let energetic = 7; // seconds of rapid fire left

    const launch = (w: number, h: number) => {
      rockets.push({
        x: rand(0.12, 0.88) * w,
        y: h + 10,
        vy: -rand(0.85, 1.15) * h * 0.95,
        targetY: rand(0.14, 0.42) * h,
        color: FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
        heart: Math.random() < 0.3,
      });
    };

    const explode = (r: Rocket, w: number) => {
      const small = w < 700;
      const n = small ? 54 : 84;
      const power = (small ? 150 : 210) * rand(0.8, 1.15);
      for (let i = 0; i < n; i++) {
        let vx: number;
        let vy: number;
        if (r.heart) {
          const a = (i / n) * Math.PI * 2;
          vx = (16 * Math.pow(Math.sin(a), 3)) / 16;
          vy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16;
          vx *= power * 0.95;
          vy *= power * 0.95;
        } else {
          const a = Math.random() * Math.PI * 2;
          const s = power * Math.pow(Math.random(), 0.45);
          vx = Math.cos(a) * s;
          vy = Math.sin(a) * s;
        }
        if (sparks.length < 1100) {
          sparks.push({
            x: r.x,
            y: r.y,
            vx,
            vy,
            life: 0,
            span: rand(1.3, 2.3),
            color: r.heart ? "#D8455F" : Math.random() < 0.8 ? r.color : "#F7F0E6",
            size: rand(1.2, 2.4),
          });
        }
      }
    };

    return runCanvas(canvas, {
      frame(ctx, w, h, dt) {
        clock += dt;
        energetic -= dt;

        if (signal.current.salvo > 0) {
          signal.current.salvo = 0;
          for (let i = 0; i < 5; i++) launch(w, h);
          energetic = 7;
          nextLaunch = clock + 0.5;
        }
        if (clock > nextLaunch) {
          launch(w, h);
          nextLaunch = clock + (energetic > 0 ? rand(0.35, 0.75) : rand(1.3, 2.6));
        }

        // Fade the previous frame instead of clearing it — that is what leaves the trails.
        ctx.globalCompositeOperation = "destination-out";
        ctx.globalAlpha = 1;
        ctx.fillStyle = "rgba(0,0,0,0.2)";
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = "lighter";

        rockets = rockets.filter((r) => {
          r.y += r.vy * dt;
          r.vy += h * 0.35 * dt;
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = "#F3DDAE";
          ctx.fillRect(r.x - 1, r.y, 2, 6);
          if (r.y <= r.targetY || r.vy >= -40) {
            explode(r, w);
            return false;
          }
          return true;
        });

        const drag = Math.pow(0.975, dt * 60);
        sparks = sparks.filter((s) => {
          s.life += dt / s.span;
          if (s.life >= 1) return false;
          s.vx *= drag;
          s.vy = s.vy * drag + 70 * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          const fade = 1 - s.life;
          ctx.globalAlpha = fade * fade * (0.75 + 0.25 * Math.random());
          ctx.fillStyle = s.color;
          ctx.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
          return true;
        });

        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
      },
    });
  }, [reduced]);

  // ------------------------------------------------------------ confetti
  useEffect(() => {
    const canvas = confettiRef.current;
    if (!canvas) return;
    let pieces: Confetto[] = [];

    const shower = (w: number, h: number) => {
      const n = reduced ? 26 : w < 700 ? 110 : 190;
      for (let i = 0; i < n; i++) {
        pieces.push({
          x: rand(0, 1) * w,
          y: rand(-0.9, -0.02) * h,
          vx: rand(-30, 30),
          vy: rand(70, 190),
          w: rand(4, 9),
          h: rand(7, 15),
          rot: rand(0, Math.PI * 2),
          spin: rand(-3, 3),
          flip: rand(0, Math.PI * 2),
          flipSpeed: rand(2, 6),
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        });
      }
      if (pieces.length > 520) pieces = pieces.slice(-520);
    };

    return runCanvas(canvas, {
      frame(ctx, w, h, dt, t) {
        if (signal.current.shower > 0) {
          signal.current.shower = 0;
          shower(w, h);
        }
        const speed = reduced ? 0.35 : 1;
        ctx.clearRect(0, 0, w, h);
        pieces = pieces.filter((p) => {
          p.y += p.vy * dt * speed;
          p.x += (p.vx + Math.sin(t * 1.4 + p.flip) * 26) * dt * speed;
          p.rot += p.spin * dt * speed;
          p.flip += p.flipSpeed * dt * speed;
          if (p.y > h + 20) return false;
          const fold = Math.cos(p.flip);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, fold);
          ctx.globalAlpha = 0.55 + 0.45 * Math.abs(fold);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
          return true;
        });
        ctx.globalAlpha = 1;
      },
    });
  }, [reduced]);

  return (
    <>
      <canvas
        ref={fireRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      <canvas
        ref={confettiRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    </>
  );
}
