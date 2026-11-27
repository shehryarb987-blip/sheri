"use client";

import { useEffect, useRef } from "react";
import { glowSprite, runCanvas } from "@/lib/canvas";
import { clamp, rand } from "@/lib/animations";

interface Star {
  x: number;
  y: number;
  depth: number;
  r: number;
  alpha: number;
  speed: number;
  phase: number;
  warm: boolean;
}

interface Constellation {
  points: Array<[number, number]>;
  closed?: boolean;
  /** Extra line segments as index pairs, drawn after the main path. */
  extra?: Array<[number, number]>;
  /** Separate strokes — when set, replaces the single continuous path. */
  strokes?: number[][];
  delay: number;
}

// An "H", a heart, and a small arc of five — hand-placed so they feel discovered, not drawn.
const CONSTELLATIONS: Constellation[] = [
  {
    points: [[-0.52, -0.72], [-0.46, 0.02], [-0.55, 0.7], [0.48, -0.68], [0.53, -0.03], [0.47, 0.74]],
    strokes: [[0, 1, 2], [3, 4, 5], [1, 4]],
    delay: 1.2,
  },
  {
    points: [[0, 0.75], [-0.62, 0.12], [-0.7, -0.4], [-0.36, -0.72], [0, -0.38], [0.36, -0.72], [0.7, -0.4], [0.62, 0.12]],
    closed: true,
    delay: 4.2,
  },
  {
    points: [[-0.8, 0.2], [-0.4, -0.25], [0, 0.1], [0.4, -0.3], [0.8, 0.15]],
    delay: 7,
  },
];

export default function StarField({ reduced = false }: { reduced?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    const glow = glowSprite("rgba(255, 244, 222, 1)", 64);
    const goldGlow = glowSprite("rgba(226, 190, 128, 1)", 64);
    let stars: Star[] = [];
    let start = 0;
    const pointer = { x: 0.5, y: 0.5 };
    const eased = { x: 0.5, y: 0.5 };
    let shooting: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
    let nextShooting = 5;

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX / window.innerWidth;
      pointer.y = e.clientY / window.innerHeight;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const stop = runCanvas(canvas, {
      resize(w, h) {
        const count = reduced ? 320 : clamp(Math.round((w * h) / 620), 650, 2600);
        stars = Array.from({ length: count }, () => {
          const depth = Math.pow(Math.random(), 2.4);
          return {
            // Over-scan so parallax never reveals an empty edge.
            x: rand(-0.06, 1.06) * w,
            y: rand(-0.06, 1.06) * h,
            depth,
            r: 0.3 + depth * 1.5,
            alpha: rand(0.25, 1),
            speed: rand(0.3, 1.8),
            phase: rand(0, Math.PI * 2),
            warm: Math.random() < 0.3,
          };
        });
      },
      frame(ctx, w, h, dt, t) {
        if (!start) start = t;
        const time = t - start;
        ctx.clearRect(0, 0, w, h);

        eased.x += (pointer.x - eased.x) * Math.min(1, dt * 1.5);
        eased.y += (pointer.y - eased.y) * Math.min(1, dt * 1.5);
        const driftX = reduced ? 0 : Math.sin(time * 0.045) * 18 + (eased.x - 0.5) * -34;
        const driftY = reduced ? 0 : Math.cos(time * 0.037) * 12 + (eased.y - 0.5) * -26;

        // ---- stars
        for (const s of stars) {
          const twinkle = reduced ? 0.8 : 0.6 + 0.4 * Math.sin(time * s.speed + s.phase);
          const x = s.x + driftX * (0.15 + s.depth);
          const y = s.y + driftY * (0.15 + s.depth);
          ctx.globalAlpha = s.alpha * twinkle * Math.min(1, time / 2.5);
          if (s.r < 1.1) {
            ctx.fillStyle = s.warm ? "#EBD3A2" : "#F7F0E6";
            ctx.fillRect(x, y, s.r * 1.4, s.r * 1.4);
          } else {
            const size = s.r * 6;
            ctx.drawImage(s.warm ? goldGlow : glow, x - size / 2, y - size / 2, size, size);
          }
        }

        // ---- constellations
        const portrait = h > w;
        const scale = Math.min(w, h) * (portrait ? 0.2 : 0.17);
        const anchors: Array<[number, number, number]> = portrait
          ? [[0.25, 0.17, 1], [0.76, 0.26, 0.9], [0.5, 0.8, 0.85]]
          : [[0.16, 0.3, 1], [0.84, 0.3, 0.95], [0.5, 0.86, 0.8]];

        CONSTELLATIONS.forEach((c, index) => {
          const progress = reduced ? 1 : clamp((time - c.delay) / 4.5, 0, 1);
          if (progress <= 0) return;
          const [ax, ay, as] = anchors[index];
          const ox = ax * w + driftX * 0.6;
          const oy = ay * h + driftY * 0.6;
          const pts = c.points.map(([px, py]) => [ox + px * scale * as, oy + py * scale * as]);
          const strokes = c.strokes ?? [c.closed ? [...pts.keys(), 0] : [...pts.keys()]];

          // Measure, then draw only the revealed length of line.
          const segments: Array<[number[], number[], number]> = [];
          let total = 0;
          for (const stroke of strokes) {
            for (let i = 0; i < stroke.length - 1; i++) {
              const a = pts[stroke[i]];
              const b = pts[stroke[i + 1]];
              const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
              segments.push([a, b, len]);
              total += len;
            }
          }
          let remaining = total * progress;
          ctx.globalAlpha = 0.42;
          ctx.strokeStyle = "#D4AF72";
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          for (const [a, b, len] of segments) {
            if (remaining <= 0) break;
            const k = Math.min(1, remaining / len);
            ctx.moveTo(a[0], a[1]);
            ctx.lineTo(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k);
            remaining -= len;
          }
          ctx.stroke();

          pts.forEach(([x, y], i) => {
            const appear = clamp(progress * pts.length - i * 0.6, 0, 1);
            const pulse = reduced ? 1 : 0.8 + 0.2 * Math.sin(time * 1.3 + i);
            const size = 15 * pulse;
            ctx.globalAlpha = appear * 0.95;
            ctx.drawImage(goldGlow, x - size / 2, y - size / 2, size, size);
          });
        });

        // ---- the occasional shooting star
        if (!reduced) {
          if (!shooting && time > nextShooting) {
            shooting = {
              x: rand(0.1, 0.7) * w,
              y: rand(0.05, 0.35) * h,
              vx: rand(260, 420),
              vy: rand(90, 170),
              life: 1,
            };
            nextShooting = time + rand(6, 11);
          }
          if (shooting) {
            shooting.x += shooting.vx * dt;
            shooting.y += shooting.vy * dt;
            shooting.life -= dt * 1.1;
            const tail = 0.22;
            const gradient = ctx.createLinearGradient(
              shooting.x,
              shooting.y,
              shooting.x - shooting.vx * tail,
              shooting.y - shooting.vy * tail,
            );
            gradient.addColorStop(0, "rgba(247,240,230,0.9)");
            gradient.addColorStop(1, "rgba(212,175,114,0)");
            ctx.globalAlpha = Math.max(0, Math.sin(Math.PI * clamp(shooting.life, 0, 1)));
            ctx.strokeStyle = gradient;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(shooting.x, shooting.y);
            ctx.lineTo(shooting.x - shooting.vx * tail, shooting.y - shooting.vy * tail);
            ctx.stroke();
            if (shooting.life <= 0) shooting = null;
          }
        }
        ctx.globalAlpha = 1;
      },
    });

    return () => {
      stop();
      window.removeEventListener("pointermove", onMove);
    };
  }, [reduced]);

  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
}
