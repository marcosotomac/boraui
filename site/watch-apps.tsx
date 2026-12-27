"use client";

import { useEffect, useState } from "react";
import { AiLogo, aiBrandName, type AiBrand } from "../registry/boraui/ai-logo";
import { AppLogo, appTitle, type AppName } from "../registry/boraui/app-logo";
import { AppleWatch, type WatchAlert, type WatchApp } from "../registry/boraui/apple-watch";
import { Button } from "../registry/boraui/button";
import { BoraIcon, HeliumIcon, RexIcon, T3Icon, TailscaleIcon } from "./mac-icons";
import "./watch-apps.css";

const ai = (brand: AiBrand, size = 30) => <AiLogo brand={brand} size={size} label={null} />;

const rings = [["Runs", 86, "#d2542f", "31 of 36"], ["Reviews", 64, "#e2a043", "9 of 14"], ["Focus", 72, "#8fb7a5", "2h 52m"]] as const;
function Rings() {
  return (
    <div className="w-rings">
      <svg viewBox="0 0 120 120" role="img" aria-label="Today: runs 86%, reviews 64%, focus 72%">{rings.map(([name, value, color], i) => { const r = 53 - i * 14.5; return <g key={name} style={{ stroke: color }}><circle cx="60" cy="60" r={r} opacity="0.22" /><circle cx="60" cy="60" r={r} pathLength="100" strokeDasharray={`${value} 100`} style={{ animationDelay: `${120 + i * 110}ms` }} /></g>; })}</svg>
      <ul>{rings.map(([name, , color, text]) => <li key={name}><span style={{ color }}>{name}</span><strong>{text}</strong></li>)}</ul>
    </div>
  );
}

const runs: [AiBrand, string, string, boolean][] = [["claude-code", "Fix the checkout", "Testing", true], ["codex", "Read the contracts", "31 of 48", true], ["cursor", "Rename the tokens", "Done, 4m", false], ["gemini", "Draw the charts", "Done, 12m", false], ["antigravity", "Move the images", "Done, 1h", false]];
const Runs = () => <ul className="w-list">{runs.map(([brand, name, state, on]) => <li key={name}><span>{ai(brand, 24)}</span><p><strong>{name}</strong><small data-on={on || undefined}>{state}</small></p></li>)}</ul>;

function Timer() {
  const [left, setLeft] = useState(300), [on, setOn] = useState(true);
  useEffect(() => { if (!on || !left) return; const next = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(next); }, [on, left]);
  return (
    <div className="w-timer">
      <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" opacity="0.2" /><circle cx="60" cy="60" r="54" pathLength="100" strokeDasharray={`${left / 3} 100`} /></svg>
      <p role="timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</p>
      <button type="button" onClick={() => { if (!left) setLeft(300); setOn(left ? !on : true); }}>{!left ? "Again" : on ? "Pause" : "Go on"}</button>
    </div>
  );
}
function Asks() {
  const [said, say] = useState<string>();
  return (
    <div className="w-asks"><span>{ai("claude", 30)}</span><p key={said}>{said ?? "Good evening. What do you need?"}</p>
      {[["What is running?", "Two runs. The checkout fix is testing, and the contracts are at 31 of 48."], ["How is my week?", "Calm. One review tomorrow at two, and nothing on Friday."]].map(([ask, answer]) => <button key={ask} type="button" onClick={() => say(answer)}>{ask}</button>)}</div>
  );
}

const Rounds = ({ colors }: { colors: string[] }) => <svg viewBox="0 0 52 52" width="52" height="52"><rect width="52" height="52" fill="#141312" />{colors.map((color, i) => <circle key={color} cx="26" cy="26" r={18.5 - i * 5.4} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" pathLength="100" strokeDasharray={`${[84, 66, 74][i]} 100`} transform="rotate(-90 26 26)" />)}</svg>;
const TimerIcon = () => <svg viewBox="0 0 52 52" width="52" height="52"><rect width="52" height="52" fill="#e2a043" /><circle cx="26" cy="27.5" r="14.5" fill="none" stroke="#1c1509" strokeWidth="3.5" /><path d="M26 27.5V19M22 8.5h8" stroke="#1c1509" strokeWidth="3.5" strokeLinecap="round" /></svg>;
const RunsIcon = () => <svg viewBox="0 0 52 52" width="52" height="52"><rect width="52" height="52" fill="#b5452b" /><g fill="none" stroke="#f4f0e6" strokeWidth="3.6" strokeLinecap="round"><path d="M14 18h15M14 26h24M14 34h10" /></g><circle cx="36" cy="18" r="2.6" fill="#e2a043" /><circle cx="31.5" cy="34" r="2.6" fill="#e2a043" /></svg>;

const plainAi = (id: AiBrand, tile?: string): WatchApp => ({ id, name: aiBrandName(id), icon: ai(id), tile });
const plainApp = (id: AppName): WatchApp => ({ id, name: appTitle(id), icon: <AppLogo app={id} size={28} label={null} /> });
const full = (id: string, name: string, Icon: () => React.JSX.Element): WatchApp => ({ id, name, icon: <Icon />, tile: "none" });
export const watchApps: WatchApp[] = [
  { id: "claude", name: "Claude", icon: ai("claude", 34), tile: "#f4f0e6", children: <Asks /> },
  { id: "rings", name: "Rings", icon: <Rounds colors={["#d2542f", "#e2a043", "#8fb7a5"]} />, tile: "none", children: <Rings /> },
  { id: "runs", name: "Runs", icon: <RunsIcon />, tile: "none", children: <Runs /> },
  { id: "timer", name: "Timer", icon: <TimerIcon />, tile: "none", children: <Timer /> },
  plainAi("openai"), plainApp("slack"), full("bora", "BoraUI", BoraIcon), plainApp("whatsapp"), plainApp("figma"),
  full("t3", "T3 Code", T3Icon), plainApp("gmail"), full("rex", "Rex", RexIcon), plainAi("gemini"), plainApp("github"), full("tailscale", "Tailscale", TailscaleIcon), plainApp("notion"), plainAi("cursor"), full("helium", "Helium", HeliumIcon), plainApp("linear"),
  plainAi("deepseek"), plainApp("google-calendar"), plainAi("mistral"), plainApp("discord"), plainAi("perplexity"), plainApp("google-drive"), plainAi("antigravity"), plainApp("x"), plainAi("kimi"), plainApp("dropbox"), plainApp("instagram"), plainApp("asana"), plainApp("zoom"), plainAi("copilot"), plainApp("trello"), plainApp("linkedin"), plainAi("qwen"), plainApp("salesforce"),
];
const gauges = [{ label: "Claude", value: 62, icon: ai("claude", 23) }, { label: "Codex", value: 90, icon: <AiLogo brand="openai" size={22} label={null} />, color: "#f4f0e6" }, { label: "Antigravity", value: 26, icon: ai("antigravity", 22), color: "#d2542f" }];
const cards = [
  { id: "next", content: <div className="w-card"><small>In 24 minutes</small><strong>Design review</strong><span>Four people, one iPad</span></div> },
  { id: "week", content: <div className="w-card w-card--bars"><small>Runs this week</small><strong>214</strong><span aria-hidden="true">{[34, 52, 41, 78, 100, 62, 26].map((h, i) => <i key={i} style={{ height: `${h}%` }} data-on={i === 4 || undefined} />)}</span></div> },
  { id: "team", content: <div className="w-card"><small>With you now</small><span className="w-card__who">{(["claude", "openai", "cursor", "gemini"] as const).map((brand) => <i key={brand}>{ai(brand, 22)}</i>)}</span></div> },
];

const asks: Omit<WatchAlert, "actions">[] = [
  { id: "push", app: "Claude Code", icon: ai("claude-code", 34), title: "Push to main?", text: "All 68 checks passed. It deploys on its own." },
  { id: "money", app: "Codex", icon: ai("codex", 34), title: "Pay for 40 GB more?", text: "The index does not fit. It is $4 a month." },
  { id: "mail", app: "Gmail", icon: <AppLogo app="gmail" size={30} label={null} />, title: "Send the reply to Ana?", text: "“Thursday works. I will bring the new deck.”" },
];
/** A watch and what taps it. */
export function Wrist() {
  const [turn, setTurn] = useState(-1), [alert, setAlert] = useState<WatchAlert | null>(null), [said, say] = useState("Something needs a yes. It can wait on your desk, or tap you on the wrist.");
  function tap() {
    const next = turn + 1, ask = asks[next % asks.length];
    setTurn(next);
    setAlert({ ...ask, id: `${ask.id}-${next}`, actions: [{ label: "Yes, go on", main: true, done: "On its way", onPress: () => say(`You said yes to ${ask.app}.`) }, { label: "Not now", done: "Later, then", onPress: () => say(`${ask.app} will ask again later.`) }] });
  }
  return (
    <div className="wrist">
      <AppleWatch apps={watchApps} gauges={gauges} cards={cards} alert={alert} onAlertEnd={() => setAlert(null)} now={{ icon: ai("claude-code", 24), title: "Fix the checkout", text: "Running 145 tests", progress: 68 }} />
      <div><p aria-live="polite">{said}</p><Button onClick={tap} disabled={!!alert}>Tap my wrist</Button>
        <dl><dt>Turn the crown</dt><dd>Cards come up, lists move, the hive gets closer.</dd><dt>Press it</dt><dd>All your apps, floating.</dd><dt>Swipe the face</dt><dd>There are three.</dd><dt>The button below</dt><dd>Has a torch.</dd></dl></div>
    </div>
  );
}
export const Trio = () => (
  <div className="wrist-trio">
    <AppleWatch apps={watchApps} defaultView="apps" finish="natural" band="#5d4a37" size={238} label="The hive" />
    <AppleWatch apps={watchApps} gauges={gauges} cards={cards} defaultFace="contour" finish="silver" band="#d9d3c5" size={238} label="Contour" />
    <AppleWatch apps={watchApps} gauges={gauges} cards={cards} defaultFace="tall" accent="#d2542f" band="#8f3520" size={238} label="Tall" />
  </div>
);
