"use client";

import { useState } from "react";
import { AiLogo, type AiBrand } from "../../registry/boraui/ai-logo";
import { AppLogo } from "../../registry/boraui/app-logo";
import { Button } from "../../registry/boraui/button";
import { FileTree, type TreeItem } from "../../registry/boraui/file-tree";
import { GradientShelf } from "../../registry/boraui/gradient-shelf";
import { IpadHome } from "../../registry/boraui/ipad-home";
import { LimitNotch, type LimitAgent } from "../../registry/boraui/limit-notch";
import { MacDesktop, type MacWindow } from "../../registry/boraui/mac-desktop";
import { MacMouse } from "../../registry/boraui/mac-mouse";
import { MacKeyboard } from "../../registry/boraui/mac-keyboard";
import { SegmentedControl } from "../../registry/boraui/segmented-control";
import { SilkGradient, silkLooks, type SilkLook } from "../../registry/boraui/silk-gradient";
import { Switch } from "../../registry/boraui/switch";
import { feel, TouchFeel, type Feel } from "../../registry/boraui/touch-feel";
import { playSound, type SoundName } from "../../registry/boraui/ui-sound";
import { deskApps } from "../desk-apps";
import { BoraIcon, SafariIcon } from "../mac-icons";
import { Trio, Wrist } from "../watch-apps";
import { openLink, padApps, padNotes, padWidgets } from "../pad-apps";
import type { Examples } from "./shared";
import "./mac.css";

const ai = (brand: AiBrand, size = 26) => <AiLogo brand={brand} size={size} label={null} />;
/** The same numbers on the server and in the browser. */
const month = (seed: number, size: number) => Array.from({ length: 30 }, (_, i) => Math.round((0.12 + Math.abs(Math.sin(i * 1.7 + seed) * Math.cos(i * 0.61 + seed * 2)) ** 1.6 + (i === (seed * 7) % 29 ? 0.9 : 0)) * size));

const agents: LimitAgent[] = [
  { id: "claude", name: "Claude Max", plan: "20x", logo: ai("claude"), limits: [{ label: "5h limit", used: 38, passed: 30, resets: "3h 31m" }, { label: "Weekly limit", used: 52, passed: 61, resets: "2 days 17h" }], facts: [{ label: "Lifetime tokens", value: "14.2B" }, { label: "Longest run", value: "11h 08m" }, { label: "Current streak", value: "41d" }], days: month(3, 118e6) },
  { id: "codex", name: "Codex", plan: "Plus", logo: ai("openai"), limits: [{ label: "5h limit", used: 10, passed: 30.4, resets: "3h 29m" }, { label: "Weekly limit", used: 7, passed: 3, resets: "6 days 19h" }], facts: [{ label: "Lifetime tokens", value: "8.68B" }, { label: "Longest run", value: "7h 21m" }, { label: "Current streak", value: "27d" }], days: month(5, 74e6) },
  { id: "antigravity", name: "Antigravity", plan: "Pro", logo: ai("antigravity"), limits: [{ label: "Daily limit", used: 74, passed: 58, resets: "10h 05m" }], facts: [{ label: "Lifetime tokens", value: "1.94B" }, { label: "Longest run", value: "2h 46m" }], days: month(8, 41e6) },
  { id: "copilot", name: "GitHub Copilot", plan: "Business", logo: ai("copilot"), limits: [{ label: "Monthly requests", used: 0.5, passed: 83, resets: "5 days" }], days: month(11, 6e6) },
];

const tree: TreeItem[] = [
  { id: "app", name: "app", items: [{ id: "layout", name: "layout.tsx" }, { id: "page", name: "page.tsx" }] },
  { id: "ui", name: "components", items: [{ id: "dock", name: "app-dock.tsx" }, { id: "mac", name: "mac-desktop.tsx" }, { id: "silk", name: "silk-gradient.tsx" }] },
  { id: "readme", name: "README.md" },
];

const windows: MacWindow[] = [
  ...deskApps({ closed: ["helium", "tailscale"] }).map((win) => ({ ...win, ...(win.id === "rex" ? { x: 40, y: 60, width: 900, height: 560 } : win.id === "t3" ? { x: 400, y: 170, width: 980, height: 600 } : {}) })),
  { id: "claude", app: "Claude", closed: true, icon: ai("claude", 34), tile: "#f4f0e6", title: "Launch checklist", width: 620, height: 430, x: 90, y: 330, children: (
    <div className="mac-chat">
      <p data-me>Is the new desktop ready to ship?</p>
      <div><AiLogo brand="claude" size={22} label={null} /><p>Almost. The windows move, fill and pour into the dock. I left two things for you:</p></div>
      <ol><li>Drag Safari by its bar. The page inside is real.</li><li>Press the yellow light, and watch the window go.</li></ol>
    </div>
  ) },
  { id: "files", app: "Files", closed: true, icon: <AppLogo app="google-drive" size={32} label={null} />, title: "boraui", width: 300, height: 330, x: 1080, y: 96, children: <div style={{ padding: 10 }}><FileTree items={tree} onOpen={() => {}} defaultOpen={["app", "ui"]} /></div> },
  { id: "safari", app: "Safari", icon: <SafariIcon />, tile: "none", url: "boraui.pages.dev", src: "/", width: 1000, height: 620, x: 260, y: 78, closed: true },
];

function Looks() {
  const [look, setLook] = useState<SilkLook>("Ember");
  return (
    <div className="silk-demo">
      <SilkGradient look={look} style={{ height: 420, borderRadius: 20 }}>
        <p style={{ color: look === "Bone" || look === "Polar" || look === "Copper" ? "#18140f" : "#fff" }}>{look}</p>
      </SilkGradient>
      <SegmentedControl label="Look" value={look} onChange={(value) => setLook(value as SilkLook)} options={Object.keys(silkLooks).map((name) => ({ value: name, label: name }))} />
    </div>
  );
}
function Seeds() {
  const [seed, setSeed] = useState(4);
  return <div className="silk-demo"><SilkGradient colors={["#101418", "#23404a", "#c2572f", "#f0b46a", "#fff3da"]} shape="sweep" seed={seed} grain={0.9} style={{ height: 300, borderRadius: 20 }} /><Button variant="secondary" onClick={() => setSeed(seed + 1)}>Another one</Button></div>;
}

function Typing({ finish }: { finish: "midnight" | "silver" }) {
  const [text, setText] = useState("");
  return (
    <div className="typing">
      <input value={text} maxLength={40} placeholder="Type here" aria-label="Type here" autoComplete="off" spellCheck={false} onChange={(event) => setText(event.target.value)} />
      <MacKeyboard finish={finish} onKey={(key) => setText((now) => key === "Backspace" ? now.slice(0, -1) : key === "Enter" ? "" : key.length === 1 ? (now + key).slice(0, 40) : now)} />
    </div>
  );
}
function Mouse() {
  const [said, say] = useState("Press it, or stroke it");
  const [at, setAt] = useState({ x: 0, y: 0 });
  return (
    <div className="mouse-demo">
      <div aria-hidden="true"><i style={{ transform: `translate(${at.x}px, ${at.y}px)` }}><svg viewBox="0 0 24 24" width="26" height="26"><path d="M5 3l14.5 8.2-6.6 1.700-3.400 6.100z" fill="#e2a043" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /></svg></i><span>{said}</span></div>
      <MacMouse onPress={(side) => say(side === "left" ? "Left click" : "Right click")} onStroke={(x, y) => { say("Stroking"); setAt((now) => ({ x: Math.max(-110, Math.min(110, now.x + x * 1.6)), y: Math.max(-80, Math.min(80, now.y + y * 1.6)) })); }} />
    </div>
  );
}
const feels: [Feel, string, SoundName][] = [["tap", "Tap", "tap-soft"], ["tick", "Tick", "tick"], ["on", "On", "switch-on"], ["off", "Off", "switch-off"], ["done", "Done", "success"], ["wrong", "Wrong", "limit"]];
function Feels() {
  const [sound, setSound] = useState(true);
  return (
    <div className="feels">
      <TouchFeel skip="body" />
      <div>{feels.map(([kind, name, voice]) => <button key={kind} type="button" data-kind={kind} onClick={() => { feel(kind); if (sound) void playSound(voice, { volume: 0.4 }); }}><i aria-hidden="true" />{name}</button>)}</div>
      <Switch label="With sound" checked={sound} onChange={(event) => setSound(event.target.checked)} />
    </div>
  );
}

export const mac: Examples = {
  "mac-desktop": [["Drag a window, press its lights, open the menus", <MacDesktop windows={windows} dock={[{ id: "github", label: "GitHub", icon: <span style={{ color: "#fff", display: "grid" }}><AppLogo app="github" size={32} label={null} /></span>, tile: "linear-gradient(#3b3b39, #161615)", href: "https://github.com/marcosotomac/boraui", apart: true }]} />],
    ["In a laptop", <div style={{ width: "88%", margin: "10px auto 34px" }}><MacDesktop laptop look="Fjord" windows={[{ id: "bora", app: "BoraUI", icon: <BoraIcon />, tile: "none", url: "boraui.pages.dev/charts", src: "/charts" }]} /></div>]],
  "ipad-home": [["Open an app, then push the bar at the bottom", <IpadHome apps={padApps} widgets={padWidgets} notes={padNotes} onOpen={openLink} />],
    ["Locked, in silver", <IpadHome apps={padApps} widgets={padWidgets} notes={padNotes} onOpen={openLink} locked look="Ember" finish="silver" />]],
  "apple-watch": [["Turn the crown, press it, swipe the face", <Wrist />], ["The hive and two more faces", <Trio />]],
  "limit-notch": [["Go from one to the next", <SilkGradient look="Obsidian" seed={2} speed={0.6} className="notch-wall"><LimitNotch agents={agents} defaultOpen="codex" /></SilkGradient>], ["On the left", <SilkGradient look="Bone" speed={0.6} className="notch-wall"><LimitNotch agents={agents.slice(0, 3)} side="left" /></SilkGradient>]],
  "mac-keyboard": [["Type with yours, or press its keys", <Typing finish="midnight" />], ["In silver", <Typing finish="silver" />]],
  "mac-mouse": [["Press it, or stroke it", <Mouse />], ["In silver", <div style={{ width: 130, padding: 20 }}><MacMouse finish="silver" /></div>]],
  "touch-feel": [["Press them on a phone", <Feels />]],
  "silk-gradient": [["Eight looks", <Looks />], ["Your five colors", <Seeds />]],
  "gradient-shelf": [["Pass over them, then press a color", <GradientShelf defaultOpen="Copper" />]],
};
