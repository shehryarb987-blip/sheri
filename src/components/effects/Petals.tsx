"use client";

import { useEffect, useRef } from "react";
import { makeSprite, runCanvas } from "@/lib/canvas";
import { rand } from "@/lib/animations";

interface Petal {
  x: number;
  y: number;
  size: number;
  rot: number;
  spin: number;
  flip: number;
  flipSpeed: number;
  vy: number;
  drift: number;
  phase: number;
  alpha: number;
  sprite: number;
}

const PALETTES: Array<[string, string, string]> = [
  ["#C4324F", "#8B1538", "#3A0311"],
  ["#A81E3F", "#74102C", "#2E020D"],
  ["#D0506A", "#961A3D", "#450615"],
];

function petalSprite([light, mid, dark]: [string, string, string]) {
  return makeSprite(64, 80, (ctx) => {
    const shape = () => {
      ctx.beginPath();
      ctx.moveTo(32, 78);
      ctx.bezierCurveTo(8, 62, 0, 30, 14, 10);
      ctx.bezierCurveTo(20, 2, 28, 4, 32, 10);
      ctx.bezierCurveTo(36, 4, 44, 2, 50, 10);
      ctx.bezierCurveTo(64, 30, 56, 62, 32, 78);
      ctx.closePath();
    };
    const body = ctx.createRadialGradient(30, 30, 2, 32, 40, 46);
    body.addColorStop(0, light);
    body.addColorStop(0.55, mid);
    body.addColorStop(1, dark);
    shape();
    ctx.fillStyle = body;
    ctx.fill();

    // A soft sheen and a faint central vein give the petal its curve.
    ctx.save();
    shape();
    ctx.clip();
    const sheen = ctx.createLinearGradient(8, 6, 44, 60);
    sheen.addColorStop(0, "rgba(255,235,225,0.28)");
    sheen.addColorStop(0.5, "rgba(255,235,225,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, 64, 80);
    ctx.strokeStyle = "rgba(40,0,10,0.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(32, 76);
    ctx.quadraticCurveTo(30, 44, 32, 14);
    ctx.stroke();
    ctx.restore();
  });
}

interface Props {
  count?: number;
  reduced?: boolean;
  className?: string;
}

/** Slow, tumbling rose petals. Each one flips in 3D as it falls. */
export default function Petals({ count = 16, reduced = false, className = "" }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const sprites = PALETTES.map(petalSprite);
    let petals: Petal[] = [];

    const make = (w: number, h: number, anywhere: boolean): Petal => {
      const size = rand(0.16, 0.5);
      return {
        x: rand(-0.1, 1.1) * w,
        y: anywhere ? rand(-0.1, 1) * h : -50,
        size,
        rot: rand(0, Math.PI * 2),
        spin: rand(-0.7, 0.7),
        flip: rand(0, Math.PI * 2),
        flipSpeed: rand(0.6, 1.8),
        vy: rand(22, 46) * (0.6 + size),
        drift: rand(10, 34),
        phase: rand(0, Math.PI * 2),
        alpha: 0.45 + size * 1.1,
        sprite: Math.floor(Math.random() * sprites.length),
      };
    };

    const stop = runCanvas(canvas, {
      resize(w, h) {
        const n = reduced ? Math.ceil(count / 3) : count;
        petals = Array.from({ length: n }, () => make(w, h, true));
      },
      frame(ctx, w, h, dt, t) {
        const speed = reduced ? 0.25 : 1;
        ctx.clearRect(0, 0, w, h);
        for (let i = 0; i < petals.length; i++) {
          const p = petals[i];
          p.y += p.vy * dt * speed;
          p.x += (Math.sin(t * 0.5 + p.phase) * p.drift + 8) * dt * speed;
          p.rot += p.spin * dt * speed;
          p.flip += p.flipSpeed * dt * speed;
          if (p.y > h + 50 || p.x > w + 60) {
            petals[i] = make(w, h, false);
            continue;
          }
          const fold = Math.cos(p.flip);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(p.size * (0.25 + 0.75 * Math.abs(fold)) * Math.sign(fold || 1), p.size);
          ctx.globalAlpha = Math.min(1, p.alpha) * (0.7 + 0.3 * Math.abs(fold));
          ctx.drawImage(sprites[p.sprite], -32, -40);
          ctx.restore();
        }
        ctx.globalAlpha = 1;
      },
    });
    return stop;
  }, [count, reduced]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
