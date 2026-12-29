import type { ReactNode } from "react";
import type { Section } from "../content/sections";
import { AgentIcon } from "../registry/boraui/agent-icon";

const bars = [18, 30, 24, 40, 33, 50];
const waves = [10, 22, 38, 26, 46, 30, 18, 34, 14];

/** A tiny scene for each part of the library. It stays still until you point at it. */
const scenes: Record<Section, ReactNode> = {
  components: (
    <>
      <rect className="sc-card" x="30" y="20" width="100" height="56" rx="14" />
      <rect className="sc-soft" x="42" y="33" width="38" height="6" rx="3" />
      <rect className="sc-faint" x="42" y="45" width="26" height="6" rx="3" />
      <g className="sc-switch"><rect x="92" y="31" width="27" height="16" rx="8" /><circle cx="100" cy="39" r="5.6" /></g>
      <rect className="sc-ink sc-press" x="42" y="58" width="77" height="9" rx="4.5" />
    </>
  ),
  blocks: (
    <>
      <rect className="sc-card" x="34" y="18" width="42" height="60" rx="11" />
      <rect className="sc-soft" x="43" y="28" width="24" height="5" rx="2.5" /><rect className="sc-faint" x="43" y="38" width="16" height="5" rx="2.5" />
      <rect className="sc-card" x="82" y="18" width="44" height="27" rx="11" />
      <rect className="sc-brick sc-dock" x="82" y="51" width="44" height="27" rx="11" />
    </>
  ),
  screens: (
    <>
      <rect className="sc-card" x="26" y="16" width="108" height="66" rx="10" />
      <circle className="sc-brick" cx="35" cy="24" r="2.2" /><circle className="sc-amber" cx="42" cy="24" r="2.2" /><circle className="sc-soft" cx="49" cy="24" r="2.2" />
      <rect className="sc-stage" x="31" y="32" width="26" height="45" rx="6" />
      <rect className="sc-ink sc-row" x="35" y="37" width="18" height="6" rx="3" />
      <rect className="sc-faint" x="35" y="48" width="14" height="4" rx="2" /><rect className="sc-faint" x="35" y="57" width="16" height="4" rx="2" />
      <g className="sc-rise"><rect className="sc-soft" x="66" y="37" width="38" height="6" rx="3" /><rect className="sc-stage" x="66" y="49" width="28" height="26" rx="6" /><rect className="sc-stage" x="99" y="49" width="28" height="26" rx="6" /></g>
    </>
  ),
  pages: (
    <>
      <clipPath id="nav-page"><rect x="46" y="12" width="68" height="84" rx="9" /></clipPath>
      <rect className="sc-card" x="46" y="12" width="68" height="96" rx="9" />
      <g clipPath="url(#nav-page)"><g className="sc-scroll">
        <rect className="sc-ink" x="58" y="24" width="44" height="7" rx="3.5" /><rect className="sc-faint" x="65" y="36" width="30" height="4" rx="2" />
        <rect className="sc-amber" x="54" y="48" width="52" height="30" rx="7" />
        <rect className="sc-stage" x="54" y="84" width="24" height="22" rx="6" /><rect className="sc-stage" x="82" y="84" width="24" height="22" rx="6" />
        <rect className="sc-brick" x="54" y="112" width="52" height="18" rx="7" />
      </g></g>
    </>
  ),
  charts: (
    <>
      {bars.map((tall, i) => <rect key={i} className={i === 5 ? "sc-brick sc-bar" : "sc-bar sc-soft"} style={{ transitionDelay: `${i * 28}ms` }} x={37 + i * 15} y={78 - tall} width="10" height={tall} rx="4" />)}
      <path className="sc-line" d="M36 52C50 50 52 34 66 38s16 6 28-8 18-6 30-16" pathLength="1" />
    </>
  ),
  glances: (
    <>
      <circle className="sc-soft" cx="56" cy="47" r="25" fill="none" stroke="currentColor" strokeWidth="6" opacity="0.18" />
      <circle className="sc-line" cx="56" cy="47" r="25" pathLength="1" transform="rotate(-90 56 47)" />
      {[14, 22, 18, 30, 25, 38].map((tall, i) => <rect key={i} className={i === 5 ? "sc-brick sc-bar" : "sc-bar sc-soft"} style={{ transitionDelay: `${i * 30}ms` }} x={95 + i * 8.5} y={70 - tall} width="5" height={tall} rx="2.5" />)}
    </>
  ),
  illustrations: (
    <>
      <circle className="sc-amber sc-sun" cx="112" cy="32" r="11" />
      <g className="sc-sail"><path className="sc-ink" d="M78 18c13 12 18 27 18 42H78Z" /><path className="sc-brick" d="M73 27c-9 10-14 21-15 33h15Z" /><path className="sc-ink" d="M52 65h52c-3 9-9 12-17 12H68c-8 0-13-4-16-12Z" /></g>
      <path className="sc-wave" d="M22 80c10-6 19-6 29 0s19 6 29 0 19-6 29 0 19 6 29 0" />
    </>
  ),
  navigation: (
    <>
      <rect className="sc-ink" x="20" y="16" width="120" height="17" rx="6" />
      <circle className="sc-amber" cx="30" cy="24.5" r="3.5" />
      <path fill="var(--stage)" d="M62 23h14v3H62ZM84 23h14v3H84ZM106 23h14v3h-14Z" />
      <path className="sc-brick" d="M91 38l5 5h27a6 6 0 0 1 6 6v25a6 6 0 0 1-6 6H59a6 6 0 0 1-6-6V49a6 6 0 0 1 6-6h27Z" />
      <path fill="var(--stage)" d="M63 53h22v3H63ZM63 61h16v3H63ZM63 69h19v3H63ZM96 53h22v3H96ZM96 61h18v3H96Z" />
    </>
  ),
  backgrounds: (
    <g shapeRendering="crispEdges">
      <path className="sc-amber sc-sun" d="M44 26h12v4h4v12h-4v4H44v-4h-4V30h4Z" />
      <path className="sc-ink" d="M94 24h4v4h4v4h4v4h4v8h4v4h4v4h4v8h4v8h4v8H62v-8h4v-4h4v-8h4v-4h4v-8h4v-4h4v-8h4v-4h4Z" />
      <path fill="var(--stage)" d="M94 28h4v4h4v4h4v4h-4v4h-4v-4h-4v4h-4v4h-4v-8h4v-4h4Z" />
      <path className="sc-brick" d="M20 60h12v4h16v4h12v8h76v-4h8v12H20Z" />
    </g>
  ),
  icons: null,
  motion: (
    <>
      <path className="sc-path" d="M30 70C44 12 66 12 80 48S116 84 130 30" />
      {[0, 1, 2, 3].map((i) => <circle key={i} className={i ? "sc-ball sc-ghost" : "sc-ball sc-brick"} style={{ animationDelay: `${i * 55}ms`, opacity: i ? 0.34 - i * 0.08 : 1 }} r={i ? 6 - i : 7.5} />)}
    </>
  ),
  interactive: (
    <>
      {Array.from({ length: 28 }, (_, i) => {
        const x = 32 + (i % 7) * 16, y = 24 + Math.floor(i / 7) * 16, near = Math.max(0, 1 - Math.hypot(x - 88, y - 46) / 44);
        return <circle key={i} className="sc-dot" cx={x} cy={y} r="2.2" style={{ ["--near" as string]: near.toFixed(2), transitionDelay: `${Math.round((1 - near) * 90)}ms` }} />;
      })}
      <path className="sc-cursor" d="M88 44l5.5 19 4.2-7.7 8.3-3Z" />
    </>
  ),
  sounds: <>{waves.map((tall, i) => <rect key={i} className={i === 4 ? "sc-tone sc-brick" : "sc-tone sc-ink"} style={{ animationDelay: `${i * 60}ms` }} x={34 + i * 10.5} y={48 - tall / 2} width="5" height={tall} rx="2.5" />)}</>,
};

export function NavScene({ part }: { part: Section }) {
  if (part === "icons") return <span className="nav-scene nav-scene--icons" aria-hidden="true">{(["plan", "retrieve", "handoff", "approve", "ingest", "tool"] as const).map((name, i) => <i key={name} style={{ transitionDelay: `${i * 30}ms` }}><AgentIcon name={name} size={21} /></i>)}</span>;
  return <svg className="nav-scene" viewBox="0 0 160 96" aria-hidden="true">{scenes[part]}</svg>;
}
