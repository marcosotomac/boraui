"use client";

import { useEffect, useState } from "react";
import { AiLogo, type AiBrand } from "../../registry/boraui/ai-logo";
import { AppLogo } from "../../registry/boraui/app-logo";
import { ClickWheel, type WheelItem } from "../../registry/boraui/click-wheel";
import { FlapBoard, type FlapRow } from "../../registry/boraui/flap-board";
import { RecordDeck } from "../../registry/boraui/record-deck";
import type { Examples } from "./shared";
import "./objects.css";

const runs: [AiBrand, string, string, string, string][] = [
  ["claude-code", "Claude Code", "Review pull request 214", "18 of 24 files", "3m"],
  ["codex", "Codex", "Fix the checkout test", "Waiting for you", "7m"],
  ["cursor", "Cursor", "Rename the billing module", "Finished", "12m"],
  ["gemini", "Gemini", "Read 40 contracts", "31 of 40", "26m"],
  ["kimi", "Kimi", "Translate the release notes", "Finished", "4m"],
  ["deepseek", "DeepSeek", "Check the forecast", "Second pass", "9m"],
  ["copilot", "Copilot", "Write the missing docs", "Starting", "0m"],
];
const pocket: WheelItem[] = runs.map(([brand, name, task, state, time]) => ({
  id: brand, label: name, note: time, icon: <AiLogo brand={brand} size={15} label={null} />,
  view: <div className="pocket-run"><AiLogo brand={brand} size={46} label={null} /><b>{task}</b><span>{state}</span></div>,
}));

const jobs: [AiBrand, string, string][] = [["claude-code", "Claude Code", "Review PR 214"], ["codex", "Codex", "Fix checkout"], ["cursor", "Cursor", "Rename billing"], ["gemini", "Gemini", "Read contracts"], ["kimi", "Kimi", "Translate notes"], ["copilot", "Copilot", "Write the docs"], ["deepseek", "DeepSeek", "Check forecast"]];
const states = ["Queued", "Working", "Working", "Your turn", "Done"];
function Departures() {
  const [turn, setTurn] = useState(0);
  const [bump, setBump] = useState<Record<string, number>>({});
  useEffect(() => { const timer = setInterval(() => { if (!document.hidden) setTurn((now) => now + 1); }, 4600); return () => clearInterval(timer); }, []);
  // The first one leaves and the rest go up, like in a station
  const first = Math.floor(turn / 3);
  const rows: FlapRow[] = Array.from({ length: 5 }, (_, i) => {
    const [brand, name, task] = jobs[(first + i) % jobs.length], step = Math.max(0, Math.min(4, 4 - i + (turn % 3 === 2 && i < 2 ? 1 : 0) + (bump[brand] ?? 0) - (i ? 1 : 0)));
    return { id: brand, icon: <AiLogo brand={brand} size={20} label={null} />, cells: [name, task, states[step]] };
  });
  return <FlapBoard label="What every agent is doing" columns={[{ label: "Agent", size: 11 }, { label: "Task", size: 15, optional: true }, { label: "Status", size: 9 }]} rows={rows} onPress={(id) => setBump((all) => ({ ...all, [id]: ((all[id] ?? 0) + 1) % 3 }))} />;
}
const flights = [["LA 2005", "Cusco", "08:40"], ["IB 6650", "Madrid", "09:15"], ["AV 046", "Bogota", "10:05"]];
function Flights() {
  const [late, setLate] = useState<string[]>([]);
  return <FlapBoard label="Departures from Lima. Press one to delay it" columns={[{ label: "Flight", size: 7 }, { label: "To", size: 8 }, { label: "Leaves", size: 7 }]} rows={flights.map(([id, to, at]) => ({ id, cells: [id, to, late.includes(id) ? "Delayed" : at] }))} onPress={(id) => setLate((all) => all.includes(id) ? all.filter((one) => one !== id) : [...all, id])} />;
}

export const objects: Examples = {
  "click-wheel": [["Turn the wheel, then press the middle", <ClickWheel title="Agents" items={pocket} />], ["In silver", <ClickWheel title="Connections" finish="silver" items={(["gmail", "slack", "notion", "github", "figma", "linear"] as const).map((app) => ({ id: app, label: app === "github" ? "GitHub" : app[0].toUpperCase() + app.slice(1), icon: <AppLogo app={app} size={15} label={null} />, view: <div className="pocket-run"><AppLogo app={app} size={46} label={null} /><b>Connected</b><span>Synced a minute ago</span></div> }))} />]],
  "flap-board": [["Press a row, or pass over the letters", <Departures />], ["Only what changes turns", <Flights />]],
  "record-deck": [["Play it, push the record back or move the needle", <RecordDeck title="Checkout fix" paper="#eee7d8" length={312} speed={8} marks={[{ at: 0, label: "Read the issue", note: "4 files" }, { at: 46, label: "Found the bug", note: "tax.ts, line 88" }, { at: 118, label: "Wrote the fix", note: "31 lines" }, { at: 196, label: "Ran the tests", note: "142 passed" }, { at: 268, label: "Asked for a review", note: "Waiting for you" }]}><AiLogo brand="claude-code" size={26} label={null} /></RecordDeck>],
    ["Another label", <RecordDeck title="Release day" length={1840} speed={30} marks={[{ at: 0, label: "Branch cut", note: "v2.4" }, { at: 420, label: "Checks", note: "All green" }, { at: 1130, label: "Out to everyone", note: "38 countries" }]}><AppLogo app="github" size={26} label={null} /></RecordDeck>]],
};
