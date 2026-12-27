"use client";

import { useEffect, useState } from "react";
import { AiLogo, type AiBrand } from "../../registry/boraui/ai-logo";
import { AttachTray } from "../../registry/boraui/attach-tray";
import { CardTable, type TableCard } from "../../registry/boraui/card-table";
import { KnockoutTree, type KnockoutMatch, type KnockoutSide } from "../../registry/boraui/knockout-tree";
import { OddsCard } from "../../registry/boraui/odds-card";
import { PeopleRow, type RowPerson } from "../../registry/boraui/people-row";
import type { Examples } from "./shared";
import "./table.css";

const ai = (brand: AiBrand, size = 26) => <AiLogo brand={brand} size={size} label={null} />;

const crew: RowPerson[] = [
  { id: "claude", name: "Claude", note: "Writing the release", logo: ai("claude", 30), on: true }, { id: "codex", name: "Codex", note: "Fixing the checkout", logo: ai("codex", 30), on: true },
  { id: "cursor", name: "Cursor", note: "Waiting for a review", logo: ai("cursor", 28) }, { id: "gemini", name: "Gemini", note: "Reading 48 contracts", logo: ai("gemini", 28), on: true },
  { id: "antigravity", name: "Antigravity", note: "Moving the images", logo: ai("antigravity", 28) }, { id: "kimi", name: "Kimi", note: "Asleep until Monday", logo: ai("kimi", 28) },
  { id: "deepseek", name: "DeepSeek", note: "Done for today", logo: ai("deepseek", 28) }, { id: "mistral", name: "Mistral", note: "Done for today", logo: ai("mistral", 28) }, { id: "copilot", name: "Copilot", note: "On call", logo: ai("copilot", 28), on: true },
];
const people: RowPerson[] = ["Lucía Ferrer", "Omar Haddad", "Mei Tanaka", "Tomás Rivas", "Nadia Okafor", "Erik Lund"].map((name) => ({ id: name, name }));

/** A playing card with an AI on it. */
const face = (brand: AiBrand, rank: string) => (
  <span className="t-card"><b>{rank}<i>{ai(brand, 15)}</i></b><em>{ai(brand, 48)}</em><b>{rank}<i>{ai(brand, 15)}</i></b></span>
);
const hand: [AiBrand, string, string][] = [["claude", "A", "Claude, ace"], ["openai", "K", "OpenAI, king"], ["gemini", "Q", "Gemini, queen"], ["cursor", "J", "Cursor, jack"], ["mistral", "10", "Mistral, ten"], ["deepseek", "9", "DeepSeek, nine"], ["kimi", "8", "Kimi, eight"], ["antigravity", "7", "Antigravity, seven"], ["copilot", "6", "Copilot, six"], ["perplexity", "5", "Perplexity, five"], ["qwen", "4", "Qwen, four"], ["codex", "3", "Codex, three"], ["claude-code", "2", "Claude Code, two"]];
const cards: TableCard[] = hand.map(([brand, rank, label]) => ({ id: brand, label, face: face(brand, rank) })).reverse();

const wave = (from: number, to: number, seed: number) => Array.from({ length: 30 }, (_, i) => { const t = i / 29; return i === 29 ? to : Math.round(Math.max(2, Math.min(97, from + (to - from) * t ** 1.4 + Math.sin(i * 0.9 + seed) * 5 + Math.sin(i * 0.37 + seed * 2) * 6))); });
const friday = wave(41, 78, 2);

const side = (brand: AiBrand, name: string, score?: number): KnockoutSide => ({ id: brand, name, logo: ai(brand, 22), score });
const game = (id: string, a: KnockoutSide | undefined, b: KnockoutSide | undefined, when: string, live = false): KnockoutMatch => ({ id, sides: [a, b], when, live, winner: !live && a && b && a.score !== undefined && b.score !== undefined ? (Number(a.score) > Number(b.score) ? a.id : b.id) : undefined });
const rounds = [
  { name: "Quarter-finals", matches: [game("q1", side("claude", "Claude", 3), side("mistral", "Mistral", 1), "Mon"), game("q2", side("gemini", "Gemini", 2), side("qwen", "Qwen", 0), "Mon"), game("q3", side("openai", "OpenAI", 2), side("kimi", "Kimi", 1), "Tue"), game("q4", side("copilot", "Copilot", 1), side("deepseek", "DeepSeek", 2), "Tue")] },
  { name: "Semi-finals", matches: [game("s1", side("claude", "Claude", 2), side("gemini", "Gemini", 1), "Thu"), game("s2", side("openai", "OpenAI", 1), side("deepseek", "DeepSeek", 1), "Live", true)] },
  { name: "Final", matches: [game("f", side("claude", "Claude"), undefined, "Sun 18:00")] },
];

const poster = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="960" height="720" viewBox="0 0 960 720"><rect width="960" height="720" fill="#e9e3d5"/><circle cx="650" cy="250" r="150" fill="#b5452b"/><path d="M0 500q240-90 480 0t480 0v220H0z" fill="#26231f"/><path d="M0 585q240-80 480 0t480 0" fill="none" stroke="#e2a043" stroke-width="10"/><path d="M250 470V150l180 285z" fill="#f8f5ed"/><path d="M236 470V210L130 435z" fill="#e2a043"/></svg>')}`;
/** A short tune, made here, so there is something to hear. */
function tune() {
  const rate = 11025, notes = [392, 494, 587, 494, 440, 523, 659, 587], long = notes.length * 0.42 + 0.8, count = Math.floor(rate * long), bytes = new Uint8Array(44 + count);
  const view = new DataView(bytes.buffer), text = (at: number, word: string) => [...word].forEach((letter, i) => view.setUint8(at + i, letter.charCodeAt(0)));
  text(0, "RIFF"); view.setUint32(4, 36 + count, true); text(8, "WAVEfmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, rate, true); view.setUint32(28, rate, true); view.setUint16(32, 1, true); view.setUint16(34, 8, true); text(36, "data"); view.setUint32(40, count, true);
  for (let i = 0; i < count; i++) { const t = i / rate; let v = 0; notes.forEach((note, n) => { const since = t - n * 0.42; if (since > 0) v += Math.sin(since * note * 6.2832) * Math.exp(-since * 3.2) * Math.min(1, since * 90) * 0.3; }); bytes[44 + i] = 128 + Math.max(-1, Math.min(1, v)) * 110; }
  let raw = "";
  for (const byte of bytes) raw += String.fromCharCode(byte);
  return `data:audio/wav;base64,${btoa(raw)}`;
}
/** Nothing leaves the browser: it only takes its time. */
const pretend = (_: unknown, progress: (done: number) => void) => new Promise<void>((done) => { let at = 0; const step = () => { at += 0.03 + Math.random() * 0.07; progress(at); if (at < 1) setTimeout(step, 90); else done(); }; step(); });

function Tray() {
  const [song, setSong] = useState<string>();
  useEffect(() => setSong(tune()), []);
  return <AttachTray key={song ? "ready" : "soon"} onUpload={pretend} onRetry={pretend} defaultFiles={[{ id: "sail", name: "poster-sail.svg", size: 48200, type: "image/svg+xml", url: poster }, { id: "tune", name: "voice-note.wav", size: 45800, type: "audio/wav", url: song }, { id: "terms", name: "contract-final-v3.pdf", size: 2480000, type: "application/pdf", error: "The connection was lost halfway." }]} />;
}

export const table: Examples = {
  "people-row": [["Pass your hand over them", <div className="t-people"><PeopleRow people={crew} max={6} size={60} label="Who is working" /></div>], ["Small, with names", <div className="t-people"><PeopleRow people={people} max={4} size={40} onPick={() => {}} label="The team" /></div>]],
  "card-table": [["Throw one on the pile", <CardTable cards={cards} />], ["Another cloth", <CardTable cards={cards.slice(0, 8)} deal={4} cloth="#5a2a1c" height={400} label="Second table" />]],
  "odds-card": [["Go back in time, then pick one", <OddsCard title="Will the release ship on Friday?" icon={ai("claude-code", 26)} when="Closes Friday" live volume="312 people, 12.4k points" onPick={() => {}} odds={[{ id: "yes", label: "Yes", chance: 78, past: friday, color: "#4f8a78" }, { id: "no", label: "No", chance: 22, past: friday.map((v) => 100 - v), color: "#b5452b" }]} />],
    ["More than two", <OddsCard title="Who closes the most issues this week?" when="Ends Sunday" volume="96 people, 3.1k points" onPick={() => {}} odds={[{ id: "claude", label: "Claude", icon: ai("claude", 22), chance: 46, past: wave(30, 46, 1), color: "#d97757" }, { id: "codex", label: "Codex", icon: ai("codex", 22), chance: 38, past: wave(44, 38, 4), color: "#6d74d8" }, { id: "cursor", label: "Cursor", icon: ai("cursor", 22), chance: 16, past: wave(24, 16, 7), color: "#8c857a" }]} />]],
  "knockout-tree": [["Pass over a name", <KnockoutTree rounds={rounds} label="A friendly game of chess" />]],
  "attach-tray": [["Bring some files, or look at these", <Tray />]],
};
