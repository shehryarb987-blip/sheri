"use client";

import { useEffect, useRef } from "react";
import { heartPath, makeSprite, runCanvas } from "@/lib/canvas";
import { rand } from "@/lib/animations";

interface Heart {
  x: number;
  y: number;
  size: number;
  vy: number;
  drift: number;
  phase: number;
  life: number;
  span: number;
  sprite: number;
  tilt: number;
}

function heartSprite(fill: string, glow: string) {
  return makeSprite(40, 40, (ctx) => {
    ctx.shadowColor = glow;
    ctx.shadowBlur = 5;
    heartPath(ctx);
    ctx.fillStyle = fill;
    ctx.fill();
  });
}

interface Props {
  count?: number;
  /** Peak opacity of each heart. Keep low for a subtle shimmer. */
  opacity?: number;
  reduced?: boolean;
  className?: string;
}

/** Tiny hearts rising like sparks — fine enough to read as light, not clip-art. */
export default function FloatingHearts({
  count = 40,
  opacity = 0.6,
  reduced = false,
  className = "",
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const sprites = [
      heartSprite("#D4AF72", "rgba(212,175,114,0.9)"),
      heartSprite("#F1DEB4", "rgba(241,222,180,0.9)"),
      heartSprite("#B3243F", "rgba(179,36,63,0.9)"),
    ];
    let hearts: Heart[] = [];

    const make = (w: number, h: number, anywhere: boolean): Heart => ({
      x: rand(0, 1) * w,
      y: anywhere ? rand(0, 1) * h : h + 20,
      size: rand(4, 13),
      vy: rand(18, 60),
      drift: rand(6, 26),
      phase: rand(0, Math.PI * 2),
      life: anywhere ? Math.random() : 0,
      span: rand(5, 11),
      sprite: Math.floor(Math.random() * sprites.length),
      tilt: rand(-0.4, 0.4),
    });

    const stop = runCanvas(canvas, {
      resize(w, h) {
        const scale = w < 700 ? 0.6 : 1;
        const n = reduced ? Math.ceil(count / 5) : Math.round(count * scale);
        hearts = Array.from({ length: n }, () => make(w, h, true));
      },
      frame(ctx, w, h, dt, t) {
        const speed = reduced ? 0.25 : 1;
        ctx.clearRect(0, 0, w, h);
        for (let i = 0; i < hearts.length; i++) {
          const p = hearts[i];
          p.life += (dt * speed) / p.span;
          p.y -= p.vy * dt * speed;
          p.x += Math.sin(t * 0.8 + p.phase) * p.drift * dt * speed;
          if (p.life >= 1 || p.y < -20) {
            hearts[i] = make(w, h, false);
            continue;
          }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.tilt + Math.sin(t + p.phase) * 0.2);
          ctx.globalAlpha = Math.sin(Math.PI * p.life) * opacity;
          ctx.drawImage(sprites[p.sprite], -p.size / 2, -p.size / 2, p.size, p.size);
          ctx.restore();
        }
        ctx.globalAlpha = 1;
      },
    });
    return stop;
  }, [count, opacity, reduced]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
