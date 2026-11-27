export interface CanvasLoopOptions {
  /** Called once at start and whenever the canvas changes size (CSS pixels). */
  resize?: (w: number, h: number) => void;
  /** Called every animation frame. `dt` and `t` are in seconds. */
  frame: (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    dt: number,
    t: number,
  ) => void;
  /** Device-pixel-ratio cap. 2 keeps iPhones sharp without tripling the work. */
  maxDpr?: number;
}

/**
 * Runs a resize-aware, DPR-aware animation loop on a canvas.
 * Returns a function that stops the loop and removes its listeners.
 */
export function runCanvas(canvas: HTMLCanvasElement, opts: CanvasLoopOptions) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  let w = 0;
  let h = 0;
  let raf = 0;
  let last = 0;
  let running = true;

  const fit = () => {
    // clientWidth/Height ignore CSS transforms, so chapter zooms don't resize us.
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    if (!cw || !ch || (cw === w && ch === h)) return;
    const dpr = Math.min(window.devicePixelRatio || 1, opts.maxDpr ?? 2);
    w = cw;
    h = ch;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    opts.resize?.(w, h);
  };

  fit();
  const observer = new ResizeObserver(fit);
  observer.observe(canvas);

  const loop = (now: number) => {
    if (!running) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    if (w && h) opts.frame(ctx, w, h, dt, now / 1000);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  return () => {
    running = false;
    cancelAnimationFrame(raf);
    observer.disconnect();
  };
}

/** Builds a small offscreen sprite once so particles can be stamped cheaply. */
export function makeSprite(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const ctx = c.getContext("2d");
  if (ctx) draw(ctx);
  return c;
}

export function glowSprite(color: string, size = 48) {
  return makeSprite(size, size, (ctx) => {
    const r = size / 2;
    const g = ctx.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, color);
    g.addColorStop(0.25, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  });
}

export function heartPath(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  ctx.moveTo(20, 35);
  ctx.bezierCurveTo(3, 22, 3, 7, 13, 7);
  ctx.bezierCurveTo(18, 7, 20, 11, 20, 14);
  ctx.bezierCurveTo(20, 11, 22, 7, 27, 7);
  ctx.bezierCurveTo(37, 7, 37, 22, 20, 35);
  ctx.closePath();
}
