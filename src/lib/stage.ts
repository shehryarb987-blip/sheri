/**
 * The shared "stage" — a tiny mutable store that the scroll position writes to
 * and the background shader reads from every frame. Kept outside React on
 * purpose: it changes many times per second and must never cause a re-render.
 */
export const stage = {
  /** Where the story is, 0 (deep night) → 1 (morning). Set from scroll. */
  target: 0,
  /** The eased value the background actually draws. */
  progress: 0,
  /** A decaying flash of light, set to 1 for the big moments. */
  pulse: 0,
  /** Pointer / finger position, 0..1 from the bottom-left corner. */
  pointer: { x: 0.5, y: 0.5 },
};

export const flash = (amount = 1) => {
  stage.pulse = Math.max(stage.pulse, amount);
};

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

export const smooth = (t: number) => {
  const k = clamp(t);
  return k * k * (3 - 2 * k);
};

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

/** Shared easing so every movement in the story feels related. */
export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_IN_OUT: [number, number, number, number] = [0.7, 0, 0.2, 1];
