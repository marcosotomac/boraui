"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type GrainLogoProps = {
  /** Words, or drawings such as an app logo. Between two and eight. */
  shapes: { id: string; label: string; mark: string | ReactNode }[];
  /** The one that starts. */
  defaultShape?: string;
  /** Seconds before the next one comes. Zero waits for people. */
  every?: number;
  onChange?: (id: string) => void;
  label?: string;
  className?: string;
};

const GRAINS = 5200;
const SIDE = 260;

/** Logos made of grains. A gust takes one apart and leaves the next, and your hand goes through them like through sand. */
export function GrainLogo({ shapes, defaultShape, every = 0, onChange, label = "Logos", className }: GrainLogoProps) {
  const [at, setAt] = useState(defaultShape ?? shapes[0].id);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const change = useRef<(id: string) => void>(() => {});
  const held = useRef(false);
  const ids = shapes.map((shape) => shape.id).join("|");

  function show(id: string) {
    setAt(id);
    onChange?.(id);
  }
  useEffect(() => { change.current(at); }, [at]);
  useEffect(() => {
    if (!every || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const list = ids.split("|");
    const timer = setInterval(() => { if (!held.current && !document.hidden) setAt((now) => list[(list.indexOf(now) + 1) % list.length]); }, every * 1000);
    return () => clearInterval(timer);
  }, [every, ids]);

  useEffect(() => {
    const box = root.current, view = canvas.current;
    if (!box || !view) return;
    const paint = grains(view);
    if (!paint) { box.dataset.flat = ""; return; }
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const x = new Float32Array(GRAINS), y = new Float32Array(GRAINS), dx = new Float32Array(GRAINS), dy = new Float32Array(GRAINS);
    const gx = new Float32Array(GRAINS), gy = new Float32Array(GRAINS), wait = new Float32Array(GRAINS), color = new Float32Array(GRAINS * 3), dye = new Float32Array(GRAINS * 3);
    const data = new Float32Array(GRAINS * 6), known = new Map<string, Promise<number[]>>();
    let request = 0, last = 0, clock = 0, alive = true, turn = 0, seen = true, started = false, wide = view.offsetWidth, high = view.offsetHeight;
    const hand = { x: -999, y: -999, dx: 0, dy: 0 };
    for (let i = 0; i < GRAINS; i++) { x[i] = (Math.random() - 0.5) * 500; y[i] = 190 + Math.random() * 40; }

    async function form(id: string) {
      const mine = ++turn, node = box!.querySelector<HTMLElement>(`[data-shape="${CSS.escape(id)}"]`);
      if (!node) return;
      const ink = getComputedStyle(box!).color, key = `${id} ${ink}`;
      if (!known.has(key)) known.set(key, sample(node, ink));
      const points = await known.get(key)!;
      if (!alive || mine !== turn || !points.length) return;
      const total = points.length / 5, order = Array.from({ length: GRAINS }, (_, i) => i).sort((a, b) => x[a] - x[b]);
      // Sorted from left to right on both sides, so the gust crosses without knots
      for (let i = 0; i < GRAINS; i++) {
        const grain = order[i], from = Math.min(total - 1, Math.floor((i / GRAINS) * total)) * 5;
        gx[grain] = points[from] + (Math.random() - 0.5) * 1.5; gy[grain] = points[from + 1] + (Math.random() - 0.5) * 1.5;
        dye.set(points.slice(from + 2, from + 5), grain * 3);
        wait[grain] = calm || !started ? 0 : 0.05 + (points[from] / SIDE + 0.5) * 0.42 + Math.random() * 0.16;
      }
      if (calm || !started) for (let i = 0; i < GRAINS; i++) { x[i] = gx[i]; y[i] = gy[i]; }
      if (!started) color.set(dye);
      started = true;
      wake();
    }
    function step(now: number) {
      request = 0;
      const time = Math.min(0.03, (now - last) / 1000 || 0.016), fit = Math.min(1.15, high / (SIDE + 50), wide / (SIDE + 60));
      last = now; clock += time;
      const mx = (hand.x - wide / 2) / fit, my = (hand.y - high / 2) / fit, push = Math.min(1, Math.hypot(hand.dx, hand.dy) / 9);
      let busy = 0;
      for (let i = 0; i < GRAINS; i++) {
        if (wait[i] > 0) {
          wait[i] -= time;
          // The gust: before a grain finds its place, the air carries it
          const lift = Math.max(0, 0.34 - wait[i]) * 3;
          dx[i] += (260 + Math.sin(y[i] * 0.03 + clock * 4) * 200) * lift * time; dy[i] += Math.sin(x[i] * 0.024 + clock * 5 + i) * 330 * lift * time;
        } else {
          const pull = 74 + (i % 7) * 7;
          dx[i] += ((gx[i] - x[i]) * pull - dx[i] * 13.5) * time; dy[i] += ((gy[i] - y[i]) * pull - dy[i] * 13.5) * time;
        }
        const ax = x[i] - mx, ay = y[i] - my, near = ax * ax + ay * ay;
        if (near < 2600) {
          const far = Math.sqrt(near) || 1, force = (1 - far / 51) * (900 + push * 3000);
          dx[i] += ((ax / far) * force + hand.dx * 90 * (1 - far / 51)) * time; dy[i] += ((ay / far) * force + hand.dy * 90 * (1 - far / 51)) * time;
        }
        x[i] += dx[i] * time; y[i] += dy[i] * time;
        const c = i * 3, o = i * 6, dip = 1 - Math.exp(-time * 6);
        if (wait[i] <= 0.1) for (let k = 0; k < 3; k++) color[c + k] += (dye[c + k] - color[c + k]) * dip;
        const speed = Math.abs(dx[i]) + Math.abs(dy[i]);
        if (speed > 2.5 || wait[i] > 0) busy++;
        data[o] = (x[i] * fit * 2) / wide; data[o + 1] = (-y[i] * fit * 2) / high; data[o + 2] = color[c]; data[o + 3] = color[c + 1]; data[o + 4] = color[c + 2]; data[o + 5] = (1.75 + (i % 5) * 0.16) * fit * Math.max(0.72, 1 - speed / 1300);
      }
      hand.dx *= 0.82; hand.dy *= 0.82;
      paint!(data, wide, high);
      if (seen && !calm && busy > 6) request = requestAnimationFrame(step);
    }
    const wake = () => { if (!request) { last = performance.now(); request = requestAnimationFrame(step); } };
    const move = (event: PointerEvent) => {
      const area = view.getBoundingClientRect(), zoom = area.width / wide || 1, nx = (event.clientX - area.left) / zoom, ny = (event.clientY - area.top) / zoom;
      if (hand.x > -900) { hand.dx = nx - hand.x; hand.dy = ny - hand.y; }
      hand.x = nx; hand.y = ny; held.current = true;
      wake();
    };
    const leave = () => { hand.x = hand.y = -999; hand.dx = hand.dy = 0; held.current = false; wake(); };
    const size = new ResizeObserver(() => { wide = view.offsetWidth; high = view.offsetHeight; wake(); });
    const watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) wake(); });
    let current = box.dataset.at ?? "";
    const skin = new MutationObserver(() => { void form(current); });
    size.observe(view); watch.observe(view); skin.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    view.addEventListener("pointermove", move); view.addEventListener("pointerleave", leave); view.addEventListener("pointercancel", leave);
    change.current = (id) => { current = id; void form(id); };
    void form(current);
    return () => { alive = false; change.current = () => {}; cancelAnimationFrame(request); size.disconnect(); watch.disconnect(); skin.disconnect(); view.removeEventListener("pointermove", move); view.removeEventListener("pointerleave", leave); view.removeEventListener("pointercancel", leave); };
  }, [ids]);

  const now = shapes.find((shape) => shape.id === at) ?? shapes[0];
  return (
    <>
      <style href="bora-grain-logo" precedence="default">
        {css}
      </style>
      <div ref={root} className={className ? `bora-grain ${className}` : "bora-grain"} data-at={now.id} role="group" aria-label={label}>
        <canvas ref={canvas} aria-hidden="true" onClick={() => show(shapes[(shapes.indexOf(now) + 1) % shapes.length].id)} />
        <div className="bora-grain__marks" role="radiogroup" aria-label={label}>
          {shapes.map((shape) => (
            <label key={shape.id}>
              <input type="radio" name={`grain-${ids}`} checked={shape.id === now.id} onChange={() => show(shape.id)} aria-label={shape.label} />
              <span data-shape={shape.id} data-word={typeof shape.mark === "string" || undefined}>{shape.mark}</span>
            </label>
          ))}
        </div>
      </div>
    </>
  );
}

/** Reads where a word or a drawing has ink, and which color. */
async function sample(node: HTMLElement, ink: string) {
  const sheet = document.createElement("canvas"), pen = sheet.getContext("2d", { willReadFrequently: true })!;
  sheet.width = sheet.height = SIDE;
  const svg = node.querySelector("svg"), word = node.textContent?.trim();
  if (svg) {
    const copy = svg.cloneNode(true) as SVGSVGElement;
    const area = svg.viewBox.baseVal, fit = Math.min((SIDE - 30) / (area.width || 1), (SIDE - 30) / (area.height || 1));
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy.setAttribute("width", String(area.width * fit)); copy.setAttribute("height", String(area.height * fit));
    copy.setAttribute("style", `color:${ink}`);
    const image = new Image();
    image.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
    try { await image.decode(); } catch { return []; }
    pen.drawImage(image, (SIDE - area.width * fit) / 2, (SIDE - area.height * fit) / 2, area.width * fit, area.height * fit);
  } else if (word) {
    const font = getComputedStyle(node).fontFamily;
    pen.font = `600 100px ${font}`;
    pen.font = `600 ${Math.min(150, (SIDE / pen.measureText(word).width) * 98)}px ${font}`;
    pen.fillStyle = ink; pen.textAlign = "center"; pen.textBaseline = "middle";
    pen.fillText(word, SIDE / 2, SIDE / 2);
  }
  const pixels = pen.getImageData(0, 0, SIDE, SIDE).data, points: number[] = [];
  // Column by column, so the list goes from left to right
  for (let x = 0; x < SIDE; x += 2) for (let y = (x / 2) % 2; y < SIDE; y += 2) {
    const i = (y * SIDE + x) * 4;
    if (pixels[i + 3] > 130) points.push(x - SIDE / 2, y - SIDE / 2, pixels[i] / 255, pixels[i + 1] / 255, pixels[i + 2] / 255);
  }
  return points;
}

function grains(view: HTMLCanvasElement) {
  const gl = view.getContext("webgl", { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
  if (!gl) return;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, "attribute vec2 p;attribute vec3 c;attribute float s;uniform float k;varying vec3 v;void main(){v=c;gl_PointSize=s*k;gl_Position=vec4(p,0.,1.);}"],
    [gl.FRAGMENT_SHADER, "precision mediump float;varying vec3 v;void main(){float a=smoothstep(.5,.32,length(gl_PointCoord-.5));gl_FragColor=vec4(v*a,a);}"],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  for (const [name, many, from] of [["p", 2, 0], ["c", 3, 8], ["s", 1, 20]] as const) { const at = gl.getAttribLocation(program, name); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, many, gl.FLOAT, false, 24, from); }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const scale = gl.getUniformLocation(program, "k");
  return (data: Float32Array, wide: number, high: number) => {
    const sharp = Math.min(2, devicePixelRatio || 1), w = Math.round(wide * sharp), h = Math.round(high * sharp);
    if (view.width !== w || view.height !== h) { view.width = w; view.height = h; gl.viewport(0, 0, w, h); }
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(scale, sharp * 1.35);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    gl.drawArrays(gl.POINTS, 0, data.length / 6);
  };
}

const css = `
.bora-grain {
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
:where(.dark, [data-theme="dark"]) .bora-grain {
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
.bora-grain { display: grid; justify-items: center; width: 100%; color: var(--_ink); }
.bora-grain > canvas { display: block; width: 100%; height: 320px; cursor: pointer; touch-action: pan-y; }
.bora-grain[data-flat] > canvas { display: none; }
.bora-grain__marks { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; }
.bora-grain label { position: relative; display: grid; place-items: center; min-width: 44px; height: 44px; border-radius: 16px; color: var(--_muted); cursor: pointer; transition: color 320ms, background-color 320ms, scale 460ms var(--_ease); }
.bora-grain label:hover { color: var(--_ink); scale: 1.08; }
.bora-grain label:has(:checked) { background: var(--_subtle); color: var(--_ink); }
.bora-grain label:has(:focus-visible) { outline: 2px solid var(--_focus); }
.bora-grain input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.bora-grain__marks span { display: grid; pointer-events: none; }
.bora-grain__marks [data-word] { padding: 0 12px; font-size: 15px; font-weight: 600; letter-spacing: -0.02em; }
.bora-grain__marks svg { width: 22px; height: 22px; opacity: 0.55; transition: opacity 320ms; }
.bora-grain label:is(:hover, :has(:checked)) svg { opacity: 1; }
@media (prefers-reduced-motion: reduce) { .bora-grain label { transition: none; } }
`;
