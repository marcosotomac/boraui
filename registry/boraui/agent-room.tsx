"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Status } from "./status-icon";

export type RoomAgent = {
  id: string;
  name: string;
  status: Status;
  /** What it is doing, as a short phrase: "Drafting the copy". */
  activity?: string;
  /** The AI it runs on, such as an AI Logo. It wears it on its body. */
  logo?: ReactNode;
};

export type AgentRoomProps = {
  /** The first one leads. Up to seven fit comfortably. */
  agents: RoomAgent[];
  /** The latest piece of work that changed hands. A new id sends it across once. */
  pass?: { id: string; from: string; to: string; label: string };
  /** Called with the agent someone picks. */
  onSelect?: (agent: RoomAgent) => void;
  /** Accessible name of the room. */
  label?: string;
  className?: string;
};

type Drop = { x: number; y: number; r: number; heat: number; dx: number; dy: number; dr: number; lx: number; ly: number };
type Goal = { id: string; x: number; y: number; r: number; status: Status };
const MOST = 7;

/** The team as one liquid. Work stretches out of one agent and melts into the next, and whoever needs you swells up in front. */
export function AgentRoom({ agents, pass, onSelect, label = "Agents at work", className }: AgentRoomProps) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [picked, setPicked] = useState<string>();
  const waiting = agents.find((agent) => agent.status === "waiting");
  const front = waiting ?? agents.find((agent) => agent.id === picked) ?? agents[0];
  const back = agents.filter((agent) => agent !== front);
  const goals: Goal[] = agents.map((agent) => {
    const index = back.indexOf(agent);
    if (index < 0) return { id: agent.id, status: agent.status, x: 50, y: back.length ? 61 : 42, r: agent.status === "waiting" ? 60 : 52 };
    const side = back.length === 1 ? 0 : (index / (back.length - 1)) * 2 - 1;
    return { id: agent.id, status: agent.status, x: 50 + side * Math.min(38, 14 + back.length * 7), y: 21 + side * side * 14, r: back.length > 4 ? 25 : 33 };
  });
  // The loop reads the latest picture of the team without starting again
  const live = useRef({ goals, pass });
  // Threads start at the first one
  goals.sort((a, b) => Number(b.id === front?.id) - Number(a.id === front?.id));
  live.current = { goals, pass };

  useEffect(() => {
    const box = root.current, view = canvas.current;
    if (!box || !view) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const paint = liquid(view);
    if (!paint) box.dataset.flat = "";
    const drops = new Map<string, Drop>();
    const data = new Float32Array(MOST * 4), load = new Float32Array(5);
    let request = 0, last = 0, clock = 0, wide = box.offsetWidth, high = box.offsetHeight, seen = true;
    let sent = "", courier = 1, mouse: { x: number; y: number } | undefined, dark = false;
    const flag = box.querySelector<HTMLElement>(".bora-room__pass");

    function step(now: number) {
      request = 0;
      const time = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      clock += time;
      const { goals, pass } = live.current;
      const ids = new Set(goals.map((goal) => goal.id));
      for (const id of drops.keys()) if (!ids.has(id)) drops.delete(id);
      if (pass && pass.id !== sent) { sent = pass.id; courier = calm ? 1 : 0; }
      const from = drops.get(pass?.from ?? ""), to = drops.get(pass?.to ?? "");
      const before = courier;
      if (courier < 1) courier = Math.min(1, courier + time / 1.65);
      if (before < 0.86 && courier >= 0.86 && to) to.dr += 95;
      if (before < 0.12 && courier >= 0.12 && from) from.dr -= 60;

      const along = (part: number): [number, number] => {
        if (!from || !to) return [0, 0];
        const at = Math.min(1, Math.max(0, part)), soft = at * at * (3 - 2 * at);
        // Work travels inside the threads, so it goes through whoever is in front
        const middle = drops.get(goals[0].id);
        if (!middle || middle === from || middle === to) return [from.x + (to.x - from.x) * soft, from.y + (to.y - from.y) * soft];
        const [a, b, own] = soft < 0.5 ? [from, middle, soft * 2] : [middle, to, soft * 2 - 1];
        return [a.x + (b.x - a.x) * own, a.y + (b.y - a.y) * own];
      };
      const eye = courier < 1 && from && to ? along(courier) : undefined;

      let count = 0;
      goals.slice(0, MOST).forEach((goal) => {
        const i = goal.id.length + goal.id.charCodeAt(0);
        const gx = (goal.x / 100) * wide, gy = (goal.y / 100) * high;
        let drop = drops.get(goal.id);
        if (!drop) { drop = { x: calm ? gx : wide / 2, y: calm ? gy : high * 0.45, r: calm ? goal.r : 8, heat: 0, dx: 0, dy: 0, dr: 0, lx: 0, ly: 0 }; drops.set(goal.id, drop); }
        let tx = gx, ty = gy, tr = goal.r;
        if (!calm) {
          const busy = goal.status === "running" ? 1 : 0.35;
          tx += Math.sin(clock * 0.9 + i * 2.1) * 4 * busy;
          ty += Math.cos(clock * 1.15 + i * 1.7) * 5 * busy;
          tr += Math.sin(clock * 2.3 + i) * 1.6 * busy;
          // Everyone leans a little towards the hand
          if (mouse) {
            const ax = mouse.x - gx, ay = mouse.y - gy, far = Math.hypot(ax, ay) || 1, pull = 26 * Math.exp(-((far / 150) ** 2));
            tx += (ax / far) * Math.min(pull, far); ty += (ay / far) * Math.min(pull, far); tr += pull * 0.14;
          }
          for (let half = 0; half < 2; half++) {
            const slice = time / 2;
            drop.dx += ((tx - drop.x) * 62 - drop.dx * 11.5) * slice; drop.x += drop.dx * slice;
            drop.dy += ((ty - drop.y) * 62 - drop.dy * 11.5) * slice; drop.y += drop.dy * slice;
            drop.dr += ((tr - drop.r) * 120 - drop.dr * 9.5) * slice; drop.r += drop.dr * slice;
          }
        } else { drop.x = tx; drop.y = ty; drop.r = tr; }
        drop.heat += ((goal.status === "waiting" ? 1 : goal.status === "error" ? -1 : 0) - drop.heat) * (calm ? 1 : 1 - Math.exp(-time * 4));
        const look = mouse ?? (eye ? { x: eye[0], y: eye[1] } : undefined);
        const lx = look ? look.x - drop.x : 0, ly = look ? look.y - drop.y : 0, far = Math.max(40, Math.hypot(lx, ly));
        drop.lx += (lx / far - drop.lx) * Math.min(1, time * 9); drop.ly += (ly / far - drop.ly) * Math.min(1, time * 9);
        const el = box!.querySelector<HTMLElement>(`[data-agent="${CSS.escape(goal.id)}"]`);
        if (el) {
          el.style.transform = `translate(${drop.x.toFixed(2)}px, ${drop.y.toFixed(2)}px)`;
          el.style.setProperty("--r", drop.r.toFixed(2));
          el.style.setProperty("--lx", drop.lx.toFixed(3));
          el.style.setProperty("--ly", drop.ly.toFixed(3));
        }
        data.set([drop.x, drop.y, drop.r, drop.heat], count++ * 4);
      });
      load.fill(0);
      let clear = false;
      if (courier < 1 && from && to) {
        const head = along(courier * 1.1), tail = along(courier * 1.1 - 0.1);
        load.set([...head, ...tail, 13 * Math.min(1, Math.sin(Math.min(1, courier * 1.03) * Math.PI) * 2)]);
        clear = [...drops.values()].every((drop) => Math.hypot(drop.x - head[0] - 12, drop.y - head[1]) > drop.r + 16);
        if (flag) flag.style.transform = `translate(${(head[0] + 24).toFixed(1)}px, ${head[1].toFixed(1)}px) translateY(-50%)`;
      }
      if (flag) flag.dataset.on = String(clear);
      paint?.(data, load, count, calm ? 0 : clock, wide, high, dark);
      if (seen && !calm) request = requestAnimationFrame(step);
    }
    const wake = () => { if (!request) { last = performance.now(); request = requestAnimationFrame(step); } };
    const theme = () => { const [r, g, b] = getComputedStyle(box).color.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0]; dark = r + g + b > 380; wake(); };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const area = box.getBoundingClientRect(), zoom = area.width / wide || 1;
      mouse = { x: (event.clientX - area.left) / zoom, y: (event.clientY - area.top) / zoom };
    };
    const leave = () => { mouse = undefined; };
    const size = new ResizeObserver(() => { wide = box.offsetWidth; high = box.offsetHeight; wake(); });
    const watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen) wake(); });
    const skin = new MutationObserver(theme);
    size.observe(box); watch.observe(box);
    skin.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    box.addEventListener("pointermove", move); box.addEventListener("pointerleave", leave); box.addEventListener("bora-room", wake);
    theme();
    return () => { cancelAnimationFrame(request); size.disconnect(); watch.disconnect(); skin.disconnect(); box.removeEventListener("pointermove", move); box.removeEventListener("pointerleave", leave); box.removeEventListener("bora-room", wake); };
  }, []);
  // With reduced motion there is no loop, so each change asks for one frame
  useEffect(() => { root.current?.dispatchEvent(new Event("bora-room")); });

  return (
    <>
      <style href="bora-agent-room" precedence="default">
        {css}
      </style>
      <div ref={root} role="group" aria-label={label} className={className ? `bora-room ${className}` : "bora-room"}>
        <canvas ref={canvas} aria-hidden="true" />
        {agents.map((agent) => (
          <button
            key={agent.id}
            type="button"
            data-agent={agent.id}
            data-status={agent.status}
            data-front={agent === front || undefined}
            aria-pressed={agent === front}
            aria-description={agent.activity ? STATE[agent.status] : undefined}
            onClick={() => { setPicked(agent.id); onSelect?.(agent); }}
          >
            <i aria-hidden="true" data-logo={agent.logo ? "" : undefined}><b /><b />{agent.logo && <em>{agent.logo}</em>}</i>
            <span><strong>{agent.name}</strong><small>{agent.activity ?? STATE[agent.status]}</small></span>
          </button>
        ))}
        <span className="bora-room__pass" aria-hidden="true">{pass?.label}</span>
        <p role="status">{waiting ? `${waiting.name} needs you${waiting.activity ? `: ${waiting.activity}` : ""}` : ""}</p>
      </div>
    </>
  );
}

const STATE: Record<Status, string> = { queued: "Resting", running: "Working", waiting: "Needs you", success: "Done", error: "Stopped by an error", skipped: "Not needed" };

const VERTEX = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FRAGMENT = `precision highp float;
uniform vec2 size; uniform float sharp; uniform float dark; uniform vec4 drops[${MOST}]; uniform int count; uniform vec4 load; uniform float bulk; uniform float time;
float melt(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * h * k / 6.0; }
float thread(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, w = b - a; return length(q - w * clamp(dot(q, w) / max(dot(w, w), 1.0), 0.0, 1.0)); }
float field(vec2 p) {
  p += vec2(sin(p.y * 0.031 + time * 0.8), cos(p.x * 0.027 - time * 0.7)) * 4.5;
  float d = 1e4;
  for (int i = 0; i < ${MOST}; i++) {
    if (i >= count) break;
    d = melt(d, length(p - drops[i].xy) - drops[i].z, 34.0);
  }
  float line = 1e4;
  for (int i = 1; i < 7; i++) {
    if (i >= count) break;
    line = min(line, thread(p, drops[0].xy, drops[i].xy) - 1.4);
  }
  // Threads grow out of the skin and leave the inside smooth
  d = mix(d, melt(d, line, 40.0), smoothstep(-20.0, -2.0, d));
  if (bulk > 0.5) d = mix(d, melt(d, thread(p, load.xy, load.zw) - bulk, 30.0), smoothstep(-22.0, -2.0, d));
  return d;
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * sharp - gl_FragCoord.y) / sharp;
  float d = field(p);
  float shade = smoothstep(22.0, -16.0, field(p - vec2(0.0, 15.0))) * mix(0.17, 0.5, dark);
  if (d > 1.0) { gl_FragColor = vec4(0.0, 0.0, 0.0, shade); return; }
  vec2 slope = vec2(field(p + vec2(2.5, 0.0)) - field(p - vec2(2.5, 0.0)), field(p + vec2(0.0, 2.5)) - field(p - vec2(0.0, 2.5))) * 0.2;
  float deep = smoothstep(0.0, 1.0, clamp(-d / 24.0, 0.0, 1.0)), lean = 1.0 - deep;
  vec3 n = normalize(vec3(slope * lean * lean * 1.25, 0.42 + deep * 0.75));
  float heat = 0.0, all = 0.0;
  for (int i = 0; i < ${MOST}; i++) {
    if (i >= count) break;
    float w = exp(-(length(p - drops[i].xy) - drops[i].z) / 11.0);
    heat += w * drops[i].w; all += w;
  }
  if (bulk > 0.5) { float w = exp(-(thread(p, load.xy, load.zw) - bulk) / 8.0); heat += w; all += w; }
  heat /= max(all, 1e-4);
  vec3 ink = mix(vec3(0.125, 0.125, 0.12), vec3(0.905, 0.89, 0.855), dark);
  vec3 body = mix(ink, vec3(0.93, 0.62, 0.22), smoothstep(0.0, 1.0, heat));
  body = mix(body, vec3(0.73, 0.27, 0.18), smoothstep(0.0, 1.0, -heat));
  vec3 sun = normalize(vec3(-0.42, -0.72, 0.62));
  float light = dot(n, sun) * 0.5 + 0.5;
  vec3 color = body * (0.7 + 0.42 * light);
  color += pow(max(dot(n, normalize(sun + vec3(0.0, 0.0, 1.0))), 0.0), 34.0) * mix(0.3, 0.22, dark);
  color += pow(1.0 - n.z, 3.0) * max(n.y, 0.0) * 0.16;
  float solid = smoothstep(0.7, -0.7, d);
  gl_FragColor = vec4(color * solid, solid + shade * (1.0 - solid));
}`;

function liquid(view: HTMLCanvasElement) {
  const gl = view.getContext("webgl", { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
  if (!gl) return;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(program, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(program, "a"), 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const size = at("size"), sharpness = at("sharp"), night = at("dark"), drops = at("drops"), total = at("count"), cargo = at("load"), bulk = at("bulk"), time = at("time");
  return (data: Float32Array, load: Float32Array, count: number, clock: number, wide: number, high: number, dark: boolean) => {
    const sharp = Math.min(2, devicePixelRatio || 1), w = Math.round(wide * sharp), h = Math.round(high * sharp);
    if (view.width !== w || view.height !== h) { view.width = w; view.height = h; gl.viewport(0, 0, w, h); }
    gl.uniform2f(size, wide, h / sharp); gl.uniform1f(sharpness, sharp); gl.uniform1f(night, dark ? 1 : 0);
    gl.uniform4fv(drops, data); gl.uniform1i(total, count);
    gl.uniform4f(cargo, load[0], load[1], load[2], load[3]); gl.uniform1f(bulk, load[4]); gl.uniform1f(time, clock);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

const css = `
.bora-room {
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
:where(.dark, [data-theme="dark"]) .bora-room {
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
.bora-room { --_on: #f4f0e6; position: relative; container-type: inline-size; box-sizing: border-box; width: 100%; height: 400px; color: var(--_ink); font-size: 14px; line-height: 18px; }
:where(.dark, [data-theme="dark"]) .bora-room { --_on: #1b1b1a; }
.bora-room > canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.bora-room > button { --r: 30; --lx: 0; --ly: 0; position: absolute; top: 0; left: 0; width: 0; height: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; text-align: center; cursor: pointer; }
.bora-room > button[data-front] { z-index: 1; }
.bora-room > button > i { position: absolute; top: -40px; left: -40px; display: flex; align-items: center; justify-content: center; gap: 15px; width: 80px; height: 80px; border-radius: 50%; transform: scale(calc(var(--r) / 40)); }
.bora-room > button:focus-visible { outline: 0; }
.bora-room > button:focus-visible > i { outline: 2px solid var(--_focus); outline-offset: 5px; }
.bora-room[data-flat] > button > i { background: #20201f; }
.dark .bora-room[data-flat] > button > i { background: #e7e3da; }
.bora-room b { width: 7px; height: 15px; border-radius: 7px; background: var(--_on); transform: translate(calc(var(--lx) * 9px), calc(var(--ly) * 8px)); transition: height 420ms var(--_ease), width 420ms var(--_ease); animation: bora-room-blink 5.2s infinite; }
.bora-room i[data-logo] b { margin-bottom: 25px; }
.bora-room i em { position: absolute; bottom: 11px; left: 50%; display: grid; place-items: center; width: 31px; height: 31px; border-radius: 50%; background: #f7f4ec; color: #1b1b1a; translate: calc(-50% + var(--lx) * 4px) calc(var(--ly) * 3px); }
.bora-room i em svg { width: 20px; height: 20px; }
.bora-room > button:nth-of-type(2n) b { animation-delay: -1.7s; }
.bora-room > button:nth-of-type(3n) b { animation-delay: -3.4s; }
.bora-room > button:is([data-status="queued"], [data-status="skipped"]) b { width: 12px; height: 3px; animation: none; }
.bora-room > button[data-status="success"] b { width: 13px; height: 7px; border: 3px solid var(--_on); border-bottom: 0; border-radius: 9px 9px 0 0; box-sizing: border-box; background: none; animation: none; }
.bora-room > button[data-status="error"] b { width: 11px; height: 3px; animation: none; }
.bora-room > button[data-status="error"] b:first-child { rotate: 16deg; }
.bora-room > button[data-status="error"] b:last-child { rotate: -16deg; }
.bora-room > button[data-status="waiting"] b { width: 9px; height: 18px; background: #1b1b1a; }
.bora-room > button > span { position: absolute; top: 0; left: -90px; display: grid; justify-items: center; width: 180px; transform: translateY(calc(var(--r) * 1px + 13px)); pointer-events: none; }
/* The threads leave from below, so the others carry their name on top */
.bora-room > button:not([data-front]) > span { transform: translateY(calc(var(--r) * -1px - 31px)); }
@container (max-width: 340px) { .bora-room > button:not([data-front]) > span { left: -21cqw; width: 42cqw; } }
.bora-room strong { font-weight: 500; letter-spacing: -0.01em; }
.bora-room > button[data-front] strong { font-size: 19px; line-height: 24px; letter-spacing: -0.03em; }
.bora-room small { max-width: 100%; color: var(--_muted); font-size: 14px; opacity: 0; transform: translateY(-5px); transition: opacity 380ms, transform 620ms var(--_ease); text-wrap: balance; }
.bora-room > button[data-front] small { opacity: 1; transform: none; }
.bora-room__pass { position: absolute; z-index: 2; top: 0; left: 0; font-size: 13px; font-weight: 500; white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 260ms; }
.bora-room__pass[data-on="true"] { opacity: 1; }
.bora-room > p { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); }
@keyframes bora-room-blink { 0%, 95%, 100% { scale: 1 1; } 97.5% { scale: 1.2 0.08; } }
@media (prefers-reduced-motion: reduce) { .bora-room * { animation: none !important; transition: none !important; } }
`;
