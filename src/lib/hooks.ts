"use client";

import { useEffect, useState } from "react";

/**
 * A tiny timeline: returns how many of the given millisecond marks have passed
 * since mount. `useSteps([500, 2000])` yields 0, then 1 at 0.5s, then 2 at 2s.
 */
export function useSteps(marks: number[]) {
  const [step, setStep] = useState(0);
  const key = marks.join(",");

  useEffect(() => {
    const times = key.split(",").map(Number);
    const timers = times.map((ms, i) => window.setTimeout(() => setStep(i + 1), ms));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [key]);

  return step;
}

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}
