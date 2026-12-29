"use client";

import { useId, useRef } from "react";
import { Glance, useGlide } from "./glance";
import { feel } from "./touch-feel";

export type BranchBridgeProps = {
  number: number;
  added: number;
  removed: number;
  /** What each commit of the branch says. */
  commits: string[];
  /** Commits that arrived to the main branch in the meantime. */
  behind?: number;
  merged?: boolean;
  /** Pressing the last point merges it. */
  onMerge?: () => void;
  bare?: boolean;
  className?: string;
};

const W = 412, UP = 16, DOWN = 74, FROM = 48, TO = 342;

/** A pull request as a way out and a way back. Commits land on the bridge, and pressing the end of it brings them home. */
export function BranchBridge({ number, added, removed, commits, behind = 1, merged = false, onMerge, bare, className }: BranchBridgeProps) {
  const id = useId().replace(/\W/g, ""), way = useRef<SVGPathElement>(null), fill = useRef<SVGPathElement>(null), spark = useRef<SVGCircleElement>(null), nodes = useRef<SVGGElement>(null);
  const bridge = `M${FROM} ${DOWN}C${FROM + 34} ${DOWN} ${FROM + 26} ${UP} ${FROM + 72} ${UP}H${TO - 72}C${TO - 26} ${UP} ${TO - 34} ${DOWN} ${TO} ${DOWN}`;
  const spot = (i: number) => FROM + 84 + ((TO - FROM - 168) * (i + 0.5)) / Math.max(1, commits.length);
  // The last commit is as far as an open branch goes
  const reach = commits.length ? 0.2 + (0.6 * (commits.length - 0.5)) / commits.length : 0.12;
  useGlide([merged ? 1 : reach], ([now]) => {
    way.current!.setAttribute("stroke-dashoffset", (1 - now).toFixed(4));
    fill.current!.style.opacity = Math.max(0, (now - reach) / (1 - reach || 1)).toFixed(3);
    const at = way.current!.getPointAtLength(way.current!.getTotalLength() * now);
    spark.current!.setAttribute("cx", at.x.toFixed(1)); spark.current!.setAttribute("cy", at.y.toFixed(1));
    spark.current!.style.opacity = now > reach + 0.01 && now < 0.985 ? "1" : "0";
    [...nodes.current!.children].forEach((node) => node.toggleAttribute("data-on", at.x + 2 >= Number(node.getAttribute("data-x"))));
  }, { speed: 4 });
  return (
    <Glance label={`Pull request ${number}`} className={className} bare={bare} color="#b79bff" value={`#${number}`} side={<><span className="bora-bridge__more">+{added}</span><span className="bora-bridge__less">−{removed}</span></>}
      icon={<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="7.5" cy="7" r="3.6" /><circle cx="7.5" cy="27" r="3.6" /><circle cx="26.5" cy="27" r="3.6" /><path d="M7.5 11v12M26.5 23V12a5 5 0 0 0-5-5h-5m4-4-4 4 4 4" /></svg>}>
      <style href="bora-branch-bridge" precedence="default">
        {css}
      </style>
      <div className="bora-bridge" data-merged={merged || undefined}>
        <svg viewBox={`0 0 ${W} 92`} aria-hidden="true">
          <defs><linearGradient id={`${id}l`} x1="0" x2="1"><stop stopColor="#7a4dff" /><stop offset="1" stopColor="#c9b5ff" /></linearGradient><linearGradient id={`${id}m`} gradientUnits="userSpaceOnUse" x1="0" x2={W}><stop stopColor="#fff" stopOpacity="0.1" /><stop offset="0.12" stopColor="#fff" /><stop offset="0.88" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0.1" /></linearGradient></defs>
          <path ref={fill} d={`${bridge}Z`} fill="#7a4dff" fillOpacity="0.2" />
          <rect x="0" y={DOWN - 1.5} width={W} height="3" fill={`url(#${id}m)`} />
          <path d={bridge} fill="none" stroke="#b79bff" strokeWidth="2" strokeDasharray="1 7" strokeLinecap="round" opacity="0.5" />
          <path ref={way} d={bridge} fill="none" stroke={`url(#${id}l)`} strokeWidth="3.6" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset="1" />
          <g fill="#000" stroke="#fff" strokeWidth="3"><circle cx={FROM} cy={DOWN} r="7.5" />{Array.from({ length: behind }, (_, i) => <circle key={i} className="bora-bridge__new" cx={FROM + ((TO - FROM) * (i + 1)) / (behind + 1)} cy={DOWN} r="7.5" />)}</g>
          <g ref={nodes} fill="#000" stroke="#b79bff" strokeWidth="3">{commits.map((text, i) => <circle key={text} className="bora-bridge__new" data-x={spot(i)} cx={spot(i)} cy={UP} r="8" />)}</g>
          <circle ref={spark} r="5" fill="#fff" className="bora-bridge__spark" />
        </svg>
        {commits.map((text, i) => <span key={text} className="bora-bridge__commit" style={{ left: `${(spot(i) / W) * 100}%` }}><b>{text}</b></span>)}
        <button type="button" disabled={merged || !onMerge} aria-label={merged ? "Merged" : `Merge pull request ${number}`} style={{ left: `${(TO / W) * 100}%`, top: `${(DOWN / 92) * 100}%` }} onClick={() => { feel("done"); onMerge?.(); }}><svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="12.5" /><path d="m9.5 15.5 3.8 3.8 7.2-8" pathLength="1" /></svg></button>
      </div>
      <p className="bora-glance__foot" role="status">{merged ? "Merged" : <>{commits.length} commits{onMerge && ", ready to merge"}</>}</p>
    </Glance>
  );
}

const css = `
.bora-bridge { position: relative; }
.bora-bridge > svg { display: block; width: 100%; height: auto; }
.bora-bridge__more { color: #5fe08a; } .bora-bridge__less { margin-left: 12px; color: #ff7a6b; }
.bora-bridge__new { transform-box: fill-box; transform-origin: center; animation: bora-bridge-land 620ms cubic-bezier(0.3, 1.5, 0.5, 1); }
.bora-bridge g > circle[data-x] { transition: fill 400ms; }
.bora-bridge[data-merged] g > circle[data-on] { fill: #b79bff; }
.bora-bridge__spark { filter: drop-shadow(0 0 7px #b79bff); }
.bora-bridge > button { position: absolute; display: grid; place-items: center; width: 48px; height: 48px; margin: -24px 0 0 -24px; padding: 0; border: 0; border-radius: 50%; background: none; cursor: pointer; }
.bora-bridge > button:disabled { cursor: default; }
.bora-bridge > button > svg { width: 30px; height: 30px; transition: scale 420ms cubic-bezier(0.3, 1.5, 0.5, 1); }
.bora-bridge > button:not(:disabled):hover > svg { scale: 1.22; }
.bora-bridge > button:active > svg { scale: 0.9; }
.bora-bridge > button circle { fill: #000; stroke: #b79bff; stroke-width: 3; stroke-dasharray: 5 4.8; transition: fill 420ms 520ms; }
.bora-bridge > button:not(:disabled) circle { transform-origin: 50% 50%; animation: bora-bridge-wait 9s linear infinite; }
.bora-bridge[data-merged] > button circle { fill: #b79bff; stroke-dasharray: none; }
.bora-bridge > button path { fill: none; stroke: #17102b; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 1; }
.bora-bridge[data-merged] > button path { stroke-dashoffset: 0; transition: stroke-dashoffset 420ms 760ms cubic-bezier(0.22, 1, 0.36, 1); }
.bora-bridge > button:focus-visible { outline: 2px solid #22b8d6; outline-offset: -4px; }
.bora-bridge__commit { position: absolute; top: ${((UP / 92) * 100).toFixed(1)}%; width: 40px; height: 40px; margin: -20px 0 0 -20px; }
.bora-bridge__commit > b { position: absolute; bottom: 34px; left: 50%; z-index: 1; padding: 5px 11px; border-radius: 12px; background: #fff; color: #17171a; font-size: 0.84rem; font-weight: 500; white-space: nowrap; opacity: 0; pointer-events: none; transform: translate(-50%, 6px) scale(0.92); transition: opacity 200ms, transform 340ms cubic-bezier(0.22, 1, 0.36, 1); }
.bora-bridge__commit:hover > b { opacity: 1; transform: translate(-50%, 0); }
@keyframes bora-bridge-land { from { opacity: 0; transform: translateY(-22px) scale(0.4); } }
@keyframes bora-bridge-wait { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .bora-bridge *, .bora-bridge { transition: none !important; animation: none !important; } }
`;
