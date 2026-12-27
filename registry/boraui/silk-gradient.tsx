"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

export type SilkShape = "satin" | "arc" | "sweep";

/** Five colors, from the ground to the brightest edge. */
export const silkLooks = {
  Obsidian: { shape: "satin", colors: ["#060607", "#1b1c20", "#44464d", "#8d9098", "#f3f2ee"] },
  Ember: { shape: "arc", colors: ["#0d0807", "#5c1712", "#b5452b", "#eb9a4c", "#fdeed2"] },
  Dune: { shape: "satin", colors: ["#4a2418", "#a5472a", "#d98a45", "#efc98d", "#fbf1df"] },
  Fjord: { shape: "arc", colors: ["#04090c", "#0b3a46", "#1c8290", "#8fd6c4", "#f5f3d8"] },
  Moss: { shape: "sweep", colors: ["#16261a", "#3f6b2f", "#a9c94f", "#e8efc6", "#6e9fb3"] },
  Copper: { shape: "sweep", colors: ["#f1ebdf", "#f0b184", "#d9552f", "#6d1f23", "#132a4a"] },
  Bone: { shape: "satin", colors: ["#c5b9a4", "#dccfb9", "#e9dfcd", "#f4ecdf", "#fffdf8"] },
  Polar: { shape: "satin", colors: ["#5f7f94", "#93b0bf", "#c3d5dc", "#e4edee", "#ffffff"] },
} satisfies Record<string, { shape: SilkShape; colors: string[] }>;

export type SilkLook = keyof typeof silkLooks;

export type SilkGradientProps = {
  look?: SilkLook;
  /** Your own five colors, from the ground to the brightest edge. Six digits each, like #b5452b. */
  colors?: string[];
  /** Folds of cloth, the edge of a planet, or one stroke across. */
  shape?: SilkShape;
  /** How sandy it is, from 0 to 1. */
  grain?: number;
  /** How fast it moves. 0 keeps it still. */
  speed?: number;
  /** Another number, another composition. */
  seed?: number;
  /** What goes over it. */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

const shapes: SilkShape[] = ["satin", "arc", "sweep"];

const shader = `precision highp float;
uniform vec2 size; uniform float time, seed, grain, dots; uniform int shape; uniform vec3 tint[5];
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
vec3 ramp(float u) {
  u = clamp(u, 0., 1.) * 4.;
  vec3 c = mix(tint[0], tint[1], smoothstep(0., 1., u));
  c = mix(c, tint[2], smoothstep(1., 2., u)); c = mix(c, tint[3], smoothstep(2., 3., u));
  return mix(c, tint[4], smoothstep(3., 4., u));
}
void main() {
  float tall = max(min(size.x, size.y), .5 * max(size.x, size.y));
  vec2 p = (gl_FragCoord.xy - .5 * size) / tall, wide = size / tall;
  float t = time * .09 + seed * 7.31, sand = hash(floor(gl_FragCoord.xy / dots) + fract(time) * 61.) - .5;
  vec2 bend = vec2(noise(p * 1.1 + t * .5), noise(p * 1.1 + 9. - t * .4)) - .5;
  float u; vec3 color;
  if (shape == 0) {
    // Cloth: every fold has a sharp, bright lip and a long soft back
    u = .10 + .16 * noise(p * .8 + seed);
    for (int i = 0; i < 5; i++) {
      float k = float(i), at = (k - 2.) * .36 * wide.y + .1 * sin(k * 5.1 + seed * 3.);
      float x = p.x / wide.x;
      float y = p.y - at - .20 * sin(x * (2.1 + .35 * k) + k * 1.9 + t * (1. + .16 * k)) + x * (.34 - .1 * k) - .12 * bend.y;
      float lip = smoothstep(-.012 - .02 * noise(vec2(x * 2. + k, t)), .004, y);
      float shine = .55 + .45 * sin(x * 2.6 + k * 2.4 + t * 1.3);
      u = mix(u, .06 + .1 * noise(p + k * 3.), lip * .72) + lip * shine * (.62 * exp(-y * 7.5) + .34 * exp(-y * 60.));
    }
    u += sand * .13 * grain;
  } else if (shape == 1) {
    // The edge of something enormous, lit from behind
    float r = 1.35 * max(wide.x, wide.y);
    vec2 c = vec2(.62 * wide.x + .05 * sin(t), -.86 * wide.y - .35);
    float d = length(p - c) - r * .92 + .05 * bend.x + .015 * sin(t * 1.4 + p.x * 3.);
    float glow = .74 + .26 * sin(p.x * 2.2 / wide.x + t);
    u = d > 0. ? glow * (.98 * exp(-d * 3.4) + .1 * exp(-d * 26.)) + .06 : .5 * exp(d * 34.) + .12 * exp(d * 9.);
    u += sand * (.1 + .34 * smoothstep(.0, .7, u) * smoothstep(1.1, .4, u)) * grain;
  } else {
    // One wide stroke: it runs through every color, crisp below and dusty above
    float x = p.x / wide.x;
    float y = p.y + .55 * x * wide.y - .10 * wide.y + .12 * sin(x * 3.2 + t) + .16 * bend.x;
    float s = 1. - (y / (.46 * wide.y * (.8 + .45 * x + .2 * sin(t * .8 + x * 2.))) + .5);
    s += sand * .34 * grain * smoothstep(.75, .1, s);
    u = s > 1. ? mix(1., 0., smoothstep(1., 1.035, s)) : max(0., s);
  }
  color = ramp(u);
  color = sqrt(max(color, 0.)) + sand * .075 * grain;
  gl_FragColor = vec4(color, 1.);
}`;

type Studio = { canvas: HTMLCanvasElement; gl: WebGLRenderingContext; at: (name: string) => WebGLUniformLocation | null };
let studio: Studio | null | undefined;

/** One painter for all of them: browsers only allow a few WebGL canvases at a time. */
function getStudio(): Studio | null {
  if (studio !== undefined && !studio?.gl.isContextLost()) return studio;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { antialias: false, preserveDrawingBuffer: true });
  if (!gl) return (studio = null);
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, "attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }"], [gl.FRAGMENT_SHADER, shader]] as const) {
    const part = gl.createShader(type)!;
    gl.shaderSource(part, source);
    gl.compileShader(part);
    gl.attachShader(program, part);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return (studio = null);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "p");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
  return (studio = { canvas, gl, at: (name) => gl.getUniformLocation(program, name) });
}

const light = (hex: string) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2);

/** Light on cloth, on the edge of a planet, or in one long stroke, with real grain. It moves so slowly that you notice it later. */
export function SilkGradient({ look = "Ember", colors = silkLooks[look].colors, shape = silkLooks[look].shape, grain = 0.6, speed = 1, seed = 1, children, className, style }: SilkGradientProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const key = colors.join();

  useEffect(() => {
    const sheet = canvas.current!, pen = sheet.getContext("2d"), box = sheet.parentElement!;
    if (!pen) return;
    const tint = new Float32Array(key.split(",").flatMap(light));
    const still = !speed || matchMedia("(prefers-reduced-motion: reduce)").matches;
    let request = 0, last = 0, clock = 0, seen = false;

    function paint() {
      const one = getStudio();
      if (!one || !sheet.width || !sheet.height) return;
      const { canvas: board, gl, at } = one, { width, height } = sheet;
      if (board.width < width) board.width = width;
      if (board.height < height) board.height = height;
      gl.viewport(0, 0, width, height);
      gl.uniform2f(at("size"), width, height);
      gl.uniform1f(at("time"), clock);
      gl.uniform1f(at("seed"), seed);
      gl.uniform1f(at("grain"), grain);
      gl.uniform1f(at("dots"), Math.max(1, Math.round(sheet.width / Math.max(1, box.clientWidth))));
      gl.uniform1i(at("shape"), shapes.indexOf(shape));
      gl.uniform3fv(at("tint"), tint);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      pen!.drawImage(board, 0, board.height - height, width, height, 0, 0, width, height);
    }
    function step(now: number) {
      request = requestAnimationFrame(step);
      // Slow light does not need every frame
      if (now - last < 40) return;
      clock += Math.min(0.1, (now - last) / 1000) * speed;
      last = now;
      paint();
    }
    const measure = new ResizeObserver(() => {
      const w = box.clientWidth, h = box.clientHeight, scale = Math.min(devicePixelRatio || 1, 2, 1600 / Math.max(w, h, 1));
      const width = Math.round(w * scale), height = Math.round(h * scale);
      if (sheet.width === width && sheet.height === height) return;
      sheet.width = width;
      sheet.height = height;
      if (seen) paint();
    });
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      cancelAnimationFrame(request);
      if (!seen) return;
      paint();
      if (!still) { last = performance.now(); request = requestAnimationFrame(step); }
    });
    measure.observe(box);
    watch.observe(box);
    return () => { cancelAnimationFrame(request); measure.disconnect(); watch.disconnect(); };
  }, [key, shape, grain, speed, seed]);

  return (
    <>
      <style href="bora-silk-gradient" precedence="default">
        {`.bora-silk { position: relative; isolation: isolate; overflow: clip; min-width: 0; }
.bora-silk > canvas { position: absolute; inset: 0; z-index: -1; width: 100%; height: 100%; }
@media (forced-colors: active) { .bora-silk > canvas { display: none; } }
/* With prefers-reduced-motion it is painted once and stays still */`}
      </style>
      <div className={className ? `bora-silk ${className}` : "bora-silk"} style={{ background: `linear-gradient(160deg, ${key})`, ...style }}>
        <canvas ref={canvas} aria-hidden="true" />
        {children}
      </div>
    </>
  );
}
