"use client";

import { useEffect, useRef } from "react";
import { stage } from "@/lib/stage";

const VERTEX = `
attribute vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
`;

/**
 * Slow folds of light, like silk moving under water. One uniform — u_progress —
 * carries the whole palette from deep night (0) through violet dusk and a coral
 * sunrise to a pearl morning (1).
 */
const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_res;
uniform float u_time;
uniform float u_progress;
uniform vec2 u_pointer;
uniform float u_pulse;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}

vec3 rgb(float r, float g, float b) { return vec3(r, g, b) / 255.0; }

// Blend five key colours along the journey:
// night → violet dusk → deep rose → coral sunrise → pearl morning.
vec3 journey(vec3 c0, vec3 c1, vec3 c2, vec3 c3, vec3 c4, float pr) {
  vec3 c = mix(c0, c1, smoothstep(0.0, 0.30, pr));
  c = mix(c, c2, smoothstep(0.30, 0.55, pr));
  c = mix(c, c3, smoothstep(0.55, 0.72, pr));
  c = mix(c, c4, smoothstep(0.72, 1.0, pr));
  return c;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  float pr = u_progress;
  float t = u_time * 0.035;

  // Domain-warped noise: the warp is what makes it fold like fabric.
  vec2 q = vec2(
    fbm(p * 1.1 + vec2(0.0, t)),
    fbm(p * 1.1 + vec2(5.2, -t * 0.8) + 1.3)
  );
  vec2 r = vec2(
    fbm(p * 1.4 + 2.4 * q + vec2(1.7, 9.2) + t * 0.6),
    fbm(p * 1.4 + 2.4 * q + vec2(8.3, 2.8) - t * 0.5)
  );
  float f = fbm(p * 1.2 + 2.6 * r);

  vec3 base = journey(rgb(6.0, 4.0, 14.0),     rgb(16.0, 9.0, 36.0),    rgb(52.0, 18.0, 64.0),    rgb(238.0, 146.0, 122.0), rgb(251.0, 240.0, 229.0), pr);
  vec3 fold = journey(rgb(32.0, 15.0, 70.0),  rgb(54.0, 24.0, 102.0),  rgb(120.0, 36.0, 98.0),   rgb(246.0, 170.0, 130.0), rgb(248.0, 220.0, 205.0), pr);
  vec3 deep = journey(rgb(50.0, 20.0, 82.0),   rgb(118.0, 40.0, 118.0), rgb(190.0, 62.0, 110.0),  rgb(226.0, 104.0, 120.0), rgb(242.0, 192.0, 198.0), pr);
  vec3 glow = journey(rgb(124.0, 66.0, 150.0), rgb(214.0, 88.0, 140.0), rgb(250.0, 150.0, 130.0), rgb(255.0, 222.0, 170.0), rgb(255.0, 251.0, 244.0), pr);

  vec3 c = base;
  c = mix(c, fold, smoothstep(0.25, 0.78, f));
  c = mix(c, deep, smoothstep(0.4, 0.95, q.x * 1.25) * 0.55);
  c = mix(c, glow, pow(clamp(r.y, 0.0, 1.0), 3.0) * 0.72);

  // The horizon: warm light climbing from the bottom of the screen at sunrise.
  float sunrise = smoothstep(0.5, 0.7, pr) * (1.0 - smoothstep(0.8, 1.0, pr));
  float horizon = exp(-pow(uv.y * 2.1, 2.0));
  c += vec3(1.0, 0.7, 0.46) * horizon * sunrise * 0.42;

  // Morning air: a breath of lavender near the top once it is light.
  float morning = smoothstep(0.8, 1.0, pr);
  c = mix(c, rgb(229.0, 214.0, 245.0), morning * 0.3 * smoothstep(0.35, 1.0, uv.y) * f);

  // Night keeps its edges dark so the words always have somewhere quiet to sit.
  float night = 1.0 - smoothstep(0.5, 0.7, pr);
  c *= 1.0 - night * 0.55 * smoothstep(0.15, 1.05, length(p));

  // The light leans gently toward her finger, and blooms on the big moments.
  float d = distance(uv, u_pointer);
  c += glow * exp(-d * d * 9.0) * 0.07;
  c += glow * u_pulse * 0.4 * exp(-dot(p, p) * 1.4);

  // Dither away any banding.
  c += (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) / 128.0;

  gl_FragColor = vec4(c, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/** How much smaller than the screen the shader renders. It is all soft light, so half is plenty. */
const RENDER_SCALE = 0.5;

export default function SilkLight({ reduced = false }: { reduced?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
    const vs = gl && compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fs = gl && compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl && vs && fs ? gl.createProgram() : null;
    if (!gl || !vs || !fs || !program) {
      canvas.style.display = "none"; // the CSS fallback underneath takes over
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      canvas.style.display = "none";
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      res: gl.getUniformLocation(program, "u_res"),
      time: gl.getUniformLocation(program, "u_time"),
      progress: gl.getUniformLocation(program, "u_progress"),
      pointer: gl.getUniformLocation(program, "u_pointer"),
      pulse: gl.getUniformLocation(program, "u_pulse"),
    };

    const fit = () => {
      const w = Math.max(2, Math.round(canvas.clientWidth * RENDER_SCALE));
      const h = Math.max(2, Math.round(canvas.clientHeight * RENDER_SCALE));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(canvas);

    const eased = { x: 0.5, y: 0.5 };
    const onPointer = (e: PointerEvent) => {
      stage.pointer.x = e.clientX / window.innerWidth;
      stage.pointer.y = 1 - e.clientY / window.innerHeight;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });

    let lost = false;
    const onLost = (e: Event) => {
      e.preventDefault();
      lost = true;
      canvas.style.display = "none";
    };
    canvas.addEventListener("webglcontextlost", onLost);

    let raf = 0;
    let last = 0;
    let clock = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (lost) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      if (!reduced) clock += dt;

      stage.progress += (stage.target - stage.progress) * Math.min(1, dt * 2.4);
      stage.pulse *= Math.exp(-dt * 1.3);
      eased.x += (stage.pointer.x - eased.x) * Math.min(1, dt * 2);
      eased.y += (stage.pointer.y - eased.y) * Math.min(1, dt * 2);

      gl.uniform2f(uniforms.res, canvas.width, canvas.height);
      gl.uniform1f(uniforms.time, 40 + clock);
      gl.uniform1f(uniforms.progress, stage.progress);
      gl.uniform2f(uniforms.pointer, eased.x, eased.y);
      gl.uniform1f(uniforms.pulse, reduced ? 0 : stage.pulse);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      canvas.removeEventListener("webglcontextlost", onLost);
    };
  }, [reduced]);

  return (
    <div aria-hidden="true" className="silk-fallback pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh">
      <canvas ref={ref} className="h-full w-full" />
      <div className="grain absolute inset-0" />
    </div>
  );
}
