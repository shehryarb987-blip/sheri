"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

const QUERY = "(hover: hover) and (pointer: fine)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/**
 * Desktop only: a small disc of light that trails the pointer and swells over
 * anything that can be pressed. It inverts whatever is beneath it, so it reads
 * on the night and on the morning alike. Never shown on touch devices.
 */
export default function Cursor() {
  const disc = useRef<HTMLDivElement>(null);
  const enabled = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.classList.add("has-cursor");

    const target = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    let scale = 1;
    let wanted = 1;
    let visible = false;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = e.clientX;
      target.y = e.clientY;
      if (!visible) {
        visible = true;
        pos.x = target.x;
        pos.y = target.y;
        if (disc.current) disc.current.style.opacity = "1";
      }
      const el = e.target as Element | null;
      wanted = el?.closest?.("button, a, input, [role='button']") ? 3.4 : 1;
    };
    const onLeave = () => {
      visible = false;
      if (disc.current) disc.current.style.opacity = "0";
    };
    const tick = () => {
      pos.x += (target.x - pos.x) * 0.22;
      pos.y += (target.y - pos.y) * 0.22;
      scale += (wanted - scale) * 0.16;
      if (disc.current) {
        disc.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%) scale(${scale})`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      root.classList.remove("has-cursor");
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={disc}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[100] h-3.5 w-3.5 rounded-full bg-white opacity-0 mix-blend-difference transition-opacity duration-300"
    />
  );
}
