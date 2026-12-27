"use client";

import { useEffect, useRef, useState } from "react";

export type SailCardProps = {
  /** The picture printed on the cloth. From another site, it needs CORS. */
  src: string;
  /** What the picture shows. */
  alt: string;
  /** Width divided by height. */
  ratio?: number;
  /** How much the air moves it on its own, from 0 to 1. */
  breeze?: number;
  className?: string;
};

const COLS = 20;
const ROWS = 26;
/** Room around the cloth so it can swing without being cut. */
const ROOM = 0.5;

/** A picture printed on a sail that hangs from two rings. The cursor is the wind, and you can pull it. */
export function SailCard({ src, alt, ratio = 0.78, breeze = 0.5, className }: SailCardProps) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [flying, setFlying] = useState(false);

  useEffect(() => {
    const box = root.current, view = canvas.current;
    if (!box || !view || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gl = view.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
    if (!gl) return;
    const cloth = weave(ratio);
    const printed = printer(gl, cloth);
    if (!printed) return;
    const paint = printed;
    let request = 0, seen = false, ready = false, last = 0, held = -1;
    const hand = { x: 0, y: 0, vx: 0, vy: 0, near: false };

    const picture = new Image();
    picture.crossOrigin = "anonymous";
    picture.onload = () => {
      try { paint.load(picture); } catch (error) { if (error instanceof DOMException) return; throw error; } // Without CORS the plain picture stays
      ready = true;
      setFlying(true);
      run();
    };
    picture.src = src;

    function step(now: number) {
      request = 0;
      if (!seen || !ready || !view || !gl) return;
      // The same speed on every screen
      for (let time = Math.min(40, now - (last || now - 16)); time > 4; time -= 8) cloth.move(now / 1000, breeze, hand, held);
      last = now;
      hand.vx *= 0.8; hand.vy *= 0.8;
      paint.draw();
      request = requestAnimationFrame(step);
    }
    function run() { if (!request && seen && ready) { last = 0; request = requestAnimationFrame(step); } }

    /** The cloth measures 1 across. */
    const place = (event: PointerEvent) => {
      const area = box.getBoundingClientRect();
      return { x: (event.clientX - area.left) / area.width, y: (event.clientY - area.top) / area.width };
    };
    const move = (event: PointerEvent) => {
      const at = place(event);
      if (hand.near) { hand.vx += (at.x - hand.x) * 0.5; hand.vy += (at.y - hand.y) * 0.5; }
      Object.assign(hand, at, { near: true });
    };
    const grab = (event: PointerEvent) => {
      if (event.button) return;
      Object.assign(hand, place(event), { near: true });
      held = cloth.nearest(hand.x, hand.y);
      box.setPointerCapture(event.pointerId);
      box.dataset.held = "";
    };
    const free = () => { held = -1; delete box.dataset.held; };
    const leave = () => { hand.near = false; };
    const on: [string, (event: PointerEvent) => void][] = [["pointermove", move], ["pointerdown", grab], ["pointerup", free], ["pointercancel", free], ["pointerleave", leave]];
    for (const [name, act] of on) box.addEventListener(name, act as EventListener);

    const size = new ResizeObserver(() => {
      const sharp = Math.min(2, devicePixelRatio);
      view.width = Math.round(view.clientWidth * sharp);
      view.height = Math.round(view.clientHeight * sharp);
      gl.viewport(0, 0, view.width, view.height);
      if (ready) paint.draw();
    });
    size.observe(view);
    const watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; run(); });
    watch.observe(box);
    return () => {
      picture.onload = null;
      cancelAnimationFrame(request);
      size.disconnect();
      watch.disconnect();
      for (const [name, act] of on) box.removeEventListener(name, act as EventListener);
      paint.clear();
    };
  }, [src, ratio, breeze]);

  return (
    <>
      <style href="bora-sail-card" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-sail ${className}` : "bora-sail"}>
        <div ref={root} className="bora-sail__cloth" data-flying={flying || undefined} style={{ aspectRatio: ratio }}>
          <img src={src} alt={alt} draggable={false} />
          <canvas ref={canvas} aria-hidden="true" />
          <i /><i />
        </div>
      </div>
    </>
  );
}

type Hand = { x: number; y: number; vx: number; vy: number; near: boolean };
type Cloth = ReturnType<typeof weave>;

/** Points joined by threads. Each one remembers where it was, and that is its speed. */
function weave(ratio: number) {
  const tall = 1 / ratio, count = COLS * ROWS;
  const now = new Float32Array(count * 3), before = new Float32Array(count * 3), normals = new Float32Array(count * 3);
  const across = 1 / (COLS - 1), down = tall / (ROWS - 1);
  const pins = [0, COLS - 1];
  for (let i = 0; i < count; i++) {
    now[i * 3] = (i % COLS) * across;
    now[i * 3 + 1] = Math.floor(i / COLS) * down;
    now[i * 3 + 2] = Math.sin((i % COLS) * 0.5) * 0.012;
  }
  before.set(now);
  const threads: number[] = [];
  const lengths: number[] = [];
  const join = (a: number, b: number, length: number) => { threads.push(a, b); lengths.push(length); };
  for (let row = 0; row < ROWS; row++) for (let col = 0; col < COLS; col++) {
    const i = row * COLS + col;
    if (col < COLS - 1) join(i, i + 1, across);
    if (row < ROWS - 1) join(i, i + COLS, down);
    if (col < COLS - 1 && row < ROWS - 1) { join(i, i + COLS + 1, Math.hypot(across, down)); join(i + 1, i + COLS, Math.hypot(across, down)); }
  }
  const fixed = (i: number, held: number) => i === held || pins.includes(i);

  return {
    now, normals, tall,
    nearest(x: number, y: number) {
      let best = -1, least = Infinity;
      for (let i = COLS; i < count; i++) {
        const far = (now[i * 3] - x) ** 2 + (now[i * 3 + 1] - y) ** 2;
        if (far < least) { least = far; best = i; }
      }
      return least < 0.03 ? best : -1;
    },
    move(time: number, breeze: number, hand: Hand, held: number) {
      const gust = (Math.sin(time * 0.9) + Math.sin(time * 2.3 + 1) * 0.5) * breeze;
      for (let i = 0; i < count; i++) {
        if (fixed(i, held)) continue;
        const at = i * 3, x = now[at], y = now[at + 1];
        let fx = gust * 0.000012, fy = 0.00016, fz = (Math.sin(time * 1.7 + x * 5 + y * 3) * 0.00007 + 0.00003) * breeze;
        if (hand.near && held < 0) {
          const push = Math.exp(-((x - hand.x) ** 2 + (y - hand.y) ** 2) / 0.022);
          fx += hand.vx * push * 0.012;
          fy += hand.vy * push * 0.012;
          fz -= Math.min(0.02, Math.hypot(hand.vx, hand.vy)) * push * 0.07 + push * 0.0001;
        }
        for (const [axis, force] of [fx, fy, fz].entries()) {
          const speed = (now[at + axis] - before[at + axis]) * 0.985;
          before[at + axis] = now[at + axis];
          now[at + axis] += Math.max(-0.05, Math.min(0.05, speed)) + force;
        }
      }
      if (held >= 0) {
        const at = held * 3;
        before.set(now.subarray(at, at + 3), at);
        now[at] += (hand.x - now[at]) * 0.3;
        now[at + 1] += (hand.y - now[at + 1]) * 0.3;
        now[at + 2] += (0.1 - now[at + 2]) * 0.1;
      }
      // The rings sit a little closer than the cloth is wide, so it sags between them
      now[0] = 0.035; now[1] = now[2] = 0;
      now[pins[1] * 3] = 0.965; now[pins[1] * 3 + 1] = now[pins[1] * 3 + 2] = 0;
      for (let pass = 0; pass < 9; pass++) for (let t = 0; t < lengths.length; t++) {
        const a = threads[t * 2], b = threads[t * 2 + 1], p = a * 3, q = b * 3;
        const dx = now[q] - now[p], dy = now[q + 1] - now[p + 1], dz = now[q + 2] - now[p + 2];
        const long = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
        const wa = fixed(a, held) ? 0 : 1, wb = fixed(b, held) ? 0 : 1;
        if (wa + wb === 0) continue;
        const pull = (long - lengths[t]) / long / (wa + wb) * 0.92;
        now[p] += dx * pull * wa; now[p + 1] += dy * pull * wa; now[p + 2] += dz * pull * wa;
        now[q] -= dx * pull * wb; now[q + 1] -= dy * pull * wb; now[q + 2] -= dz * pull * wb;
      }
    },
    /** Which way each point faces, for the light. */
    face() {
      for (let row = 0; row < ROWS; row++) for (let col = 0; col < COLS; col++) {
        const left = (row * COLS + Math.max(0, col - 1)) * 3, right = (row * COLS + Math.min(COLS - 1, col + 1)) * 3;
        const up = (Math.max(0, row - 1) * COLS + col) * 3, low = (Math.min(ROWS - 1, row + 1) * COLS + col) * 3;
        const ax = now[right] - now[left], ay = now[right + 1] - now[left + 1], az = now[right + 2] - now[left + 2];
        const bx = now[low] - now[up], by = now[low + 1] - now[up + 1], bz = now[low + 2] - now[up + 2];
        const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, long = Math.hypot(x, y, z) || 1;
        normals.set([x / long, y / long, z / long], (row * COLS + col) * 3);
      }
    },
  };
}

function printer(gl: WebGLRenderingContext, cloth: Cloth) {
  const program = gl.createProgram();
  for (const [kind, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(kind);
    if (!shader) return null;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const buffers: WebGLBuffer[] = [];
  const attribute = (name: string, size: number, data: Float32Array, use: number) => {
    const buffer = gl.createBuffer(), where = gl.getAttribLocation(program, name);
    buffers.push(buffer);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, use);
    gl.enableVertexAttribArray(where);
    gl.vertexAttribPointer(where, size, gl.FLOAT, false, 0, 0);
    return buffer;
  };
  const place = attribute("place", 3, cloth.now, gl.DYNAMIC_DRAW);
  const facing = attribute("facing", 3, cloth.normals, gl.DYNAMIC_DRAW);
  attribute("print", 2, Float32Array.from({ length: COLS * ROWS * 2 }, (_, i) => { const p = i >> 1; return i % 2 ? Math.floor(p / COLS) / (ROWS - 1) : (p % COLS) / (COLS - 1); }), gl.STATIC_DRAW);
  const corners: number[] = [];
  for (let row = 0; row < ROWS - 1; row++) for (let col = 0; col < COLS - 1; col++) {
    const i = row * COLS + col;
    corners.push(i, i + 1, i + COLS, i + 1, i + COLS + 1, i + COLS);
  }
  const index = gl.createBuffer();
  buffers.push(index);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(corners), gl.STATIC_DRAW);
  gl.uniform2f(gl.getUniformLocation(program, "room"), ROOM, cloth.tall);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let texture: WebGLTexture | null = null;
  return {
    load(picture: HTMLImageElement) {
      texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
      for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    },
    draw() {
      cloth.face();
      gl.bindBuffer(gl.ARRAY_BUFFER, place);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, cloth.now);
      gl.bindBuffer(gl.ARRAY_BUFFER, facing);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, cloth.normals);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, corners.length, gl.UNSIGNED_SHORT, 0);
    },
    clear() {
      for (const buffer of buffers) gl.deleteBuffer(buffer);
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    },
  };
}

const vertex = `
attribute vec3 place; attribute vec3 facing; attribute vec2 print;
uniform vec2 room; varying vec3 side; varying vec2 at;
void main() {
  side = facing; at = print;
  float near = 1.0 / (1.0 - place.z * 0.55);
  vec2 middle = vec2(0.5, room.y * 0.5);
  vec2 p = (place.xy - middle) * near + middle;
  vec2 full = vec2(1.0 + room.x * 2.0, room.y + room.x * 2.0);
  vec2 q = (p + room.x) / full * 2.0 - 1.0;
  gl_Position = vec4(q.x, -q.y, -place.z, 1.0);
}`;
const fragment = `
precision mediump float;
uniform sampler2D ink; varying vec3 side; varying vec2 at;
void main() {
  vec3 n = normalize(side);
  bool back = n.z < 0.0;
  if (back) n = -n;
  vec3 light = normalize(vec3(-0.45, -0.6, 0.85));
  float lit = max(dot(n, light), 0.0);
  float sheen = pow(max(dot(reflect(-light, n), vec3(0.0, 0.0, 1.0)), 0.0), 22.0);
  vec3 color = texture2D(ink, at).rgb;
  if (back) color = mix(color, vec3(0.92, 0.9, 0.85), 0.72);
  float hem = step(0.018, at.x) * step(at.x, 0.982) * step(0.014, at.y) * step(at.y, 0.986);
  color = mix(color * 0.86 + 0.08, color, hem);
  float weave = 0.985 + 0.015 * sin(at.x * 900.0) * sin(at.y * 900.0);
  gl_FragColor = vec4(color * (0.36 + lit * 0.86) * weave + sheen * 0.13, 1.0);
}`;

const css = `
.bora-sail {
  /* bora tokens: set the --bora-* variables once to theme every component */
  --_ink: var(--bora-ink, #18181b);
  --_muted: var(--bora-muted, #68686f);
  --_surface: var(--bora-surface, #ffffff);
  --_subtle: var(--bora-subtle, rgb(24 24 27 / 0.05));
  --_edge: var(--bora-edge, rgb(0 0 0 / 0.07));
  --_line: var(--bora-line, #8c8c94);
  --_primary: var(--bora-primary, #18181b);
  --_on-primary: var(--bora-on-primary, #fafafa);
  --_focus: var(--bora-focus, #0e7490);
  --_danger: var(--bora-danger, #b42318);
  --_success: var(--bora-success, #18794e);
  --_warning: var(--bora-warning, #8a5a00);
  --_info: var(--bora-info, #1d5fae);
  --_chart: var(--bora-chart, #257de0);
  --_radius: var(--bora-radius, 10px);
  --_radius-card: var(--bora-radius-card, 18px);
  --_ease: cubic-bezier(0.22, 1, 0.36, 1);
  --_shadow: 0 0 0 1px var(--_edge), 0 1px 2px rgb(0 0 0 / 0.03), 0 10px 28px -14px rgb(0 0 0 / 0.1);
  --_shadow-float: 0 0 0 1px var(--_edge), 0 4px 12px -2px rgb(0 0 0 / 0.06), 0 24px 48px -12px rgb(0 0 0 / 0.18);
}
:where(.dark, [data-theme="dark"]) .bora-sail {
  --_ink: var(--bora-ink, #f1f1f3);
  --_muted: var(--bora-muted, #a0a0a8);
  --_surface: var(--bora-surface, #1b1b1e);
  --_subtle: var(--bora-subtle, rgb(255 255 255 / 0.07));
  --_edge: var(--bora-edge, rgb(255 255 255 / 0.08));
  --_line: var(--bora-line, #74747d);
  --_primary: var(--bora-primary, #f1f1f3);
  --_on-primary: var(--bora-on-primary, #18181b);
  --_focus: var(--bora-focus, #22b8d6);
  --_danger: var(--bora-danger, #ff9385);
  --_success: var(--bora-success, #5fcf9a);
  --_warning: var(--bora-warning, #e8b44a);
  --_info: var(--bora-info, #7db8f7);
  --_chart: var(--bora-chart, #338ced);
  --_shadow: 0 0 0 1px var(--_edge), inset 0 1px 0 rgb(255 255 255 / 0.03), 0 10px 28px -14px rgb(0 0 0 / 0.5);
  --_shadow-float: 0 0 0 1px var(--_edge), inset 0 1px 0 rgb(255 255 255 / 0.04), 0 24px 48px -12px rgb(0 0 0 / 0.7);
}
.bora-sail { display: grid; justify-items: center; width: 100%; padding: 8px 0 18px; overflow-x: clip; color: var(--_ink); }
.bora-sail__cloth { position: relative; width: min(230px, 62%); touch-action: pan-y; cursor: grab; user-select: none; -webkit-user-select: none; }
.bora-sail__cloth[data-held] { cursor: grabbing; }
.bora-sail__cloth img { display: block; width: 100%; height: 100%; object-fit: cover; border-radius: 3px; box-shadow: var(--_shadow); -webkit-user-drag: none; }
.bora-sail__cloth[data-flying] img { opacity: 0; }
.bora-sail__cloth canvas { position: absolute; top: -50cqw; left: -50%; width: 200%; height: calc(100% + 100cqw); opacity: 0; pointer-events: none; filter: drop-shadow(0 18px 16px rgb(10 20 34 / 0.2)); }
.bora-sail__cloth { container-type: inline-size; }
.bora-sail__cloth[data-flying] canvas { opacity: 1; }
.bora-sail__cloth i { position: absolute; top: -5px; width: 12px; height: 12px; border-radius: 50%; box-sizing: border-box; border: 3.5px solid #b98a3c; background: var(--_surface); box-shadow: 0 1px 3px rgb(0 0 0 / 0.35); }
.bora-sail__cloth i:nth-of-type(1) { left: calc(3.5% - 6px); }
.bora-sail__cloth i:nth-of-type(2) { right: calc(3.5% - 6px); }
`;
