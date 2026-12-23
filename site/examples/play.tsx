"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AgentIcon } from "../../registry/boraui/agent-icon";
import { AgentMark } from "../../registry/boraui/agent-mark";
import { AiLogo } from "../../registry/boraui/ai-logo";
import { AppLogo } from "../../registry/boraui/app-logo";
import { CardPocket } from "../../registry/boraui/card-pocket";
import { DepthInput } from "../../registry/boraui/depth-input";
import { IllustrationApproval } from "../../registry/boraui/illustration-approval";
import { IllustrationCheckpoint } from "../../registry/boraui/illustration-checkpoint";
import { IllustrationConsensus } from "../../registry/boraui/illustration-consensus";
import { IllustrationHandoff } from "../../registry/boraui/illustration-handoff";
import { IllustrationKites } from "../../registry/boraui/illustration-kites";
import { IllustrationMemory } from "../../registry/boraui/illustration-memory";
import { IllustrationSearch } from "../../registry/boraui/illustration-search";
import { IllustrationWindmill } from "../../registry/boraui/illustration-windmill";
import { KiteGallery } from "../../registry/boraui/kite-gallery";
import { MentionInput } from "../../registry/boraui/mention-input";
import { Message } from "../../registry/boraui/message";
import { PictureBlinds } from "../../registry/boraui/picture-blinds";
import { PillInput } from "../../registry/boraui/pill-input";
import { PopDock } from "../../registry/boraui/pop-dock";
import { PreviewRail } from "../../registry/boraui/preview-rail";
import { RangeSlider, type RangeSliderProps } from "../../registry/boraui/range-slider";
import type { Source } from "../../registry/boraui/sources";
import { StreamingAnswer } from "../../registry/boraui/streaming-answer";
import { Switch } from "../../registry/boraui/switch";
import { toast } from "../../registry/boraui/toast";
import { ToolInput } from "../../registry/boraui/tool-input";
import { VoiceInput } from "../../registry/boraui/voice-input";
import type { Examples } from "./shared";

/** Delivers a text word by word. Complete at first, so nothing moves until it is asked. */
function useStream(text: string) {
  const words = text.split(/(?<=\s)/);
  const [count, setCount] = useState(words.length);
  const streaming = count < words.length;
  useEffect(() => {
    if (!streaming) return;
    const timer = setTimeout(() => setCount(count + 1), count ? 55 : 1100);
    return () => clearTimeout(timer);
  }, [count, streaming]);
  return [words.slice(0, count).join(""), streaming, () => setCount(0)] as const;
}

const sent = (title: string, description?: string) => void toast({ title, description });

function Pocket({ start = false }: { start?: boolean }) {
  const [frozen, setFrozen] = useState(start);
  return <CardPocket agent={{ name: "Researcher", character: "peaks" }} last4="4821" spent={start ? 212.4 : 128.5} limit={start ? 220 : 200} frozen={frozen} onFreeze={setFrozen} logo={<AppLogo app="stripe" size={24} label={null} />} details={[{ label: "Expires", value: "08/29" }, { label: "Only for", value: "Data and papers" }]} />;
}

const facts: Source[] = [
  { title: "Orders, week 51", url: "https://admin.shopify.com/orders", snippet: "Desk lamp: 640 units. The week before: 158.", logo: <AppLogo app="shopify" size={16} label={null} /> },
  { title: "Winter email", url: "https://mail.google.com/mail/winter", snippet: "Sent on December 14 to 3,120 people. 41% opened it.", logo: <AppLogo app="gmail" size={16} label={null} /> },
];
const answer = `The desk lamp sold **four times more** than the week before [1]. Most of those orders came from one place: the email of December 14 [2].

### What I would do next

- Send it again to the 1,840 people who didn’t open it
- Keep 200 lamps aside, because stock ends on Friday
- Leave the price as it is

You can check it yourself with this query:

\`\`\`orders.sql
select day, sum(units) from orders
where product = 'desk-lamp'
group by day;
\`\`\``;

function Answer() {
  const [text, streaming, again] = useStream(answer);
  return <div style={{ width: "100%", minHeight: 470 }}><StreamingAnswer mark={<AgentMark name="Researcher" size={30} label={null} />} name="Researcher" text={text} streaming={streaming} sources={facts} onRetry={again} onRate={() => {}} /></div>;
}

const small = { margin: 0, color: "var(--soft)", fontSize: 12.5 };

const views: { id: string; label: string; note: string; description: string; picture: ReactNode }[] = [
  { id: "kites", label: "Apps", note: "5 connected", description: "Every app it holds, on its own string.", picture: <IllustrationKites /> },
  { id: "search", label: "Research", note: "31 sources", description: "What it read, and where.", picture: <IllustrationSearch /> },
  { id: "handoff", label: "Handoffs", note: "2 today", description: "Work that changed hands.", picture: <IllustrationHandoff /> },
  { id: "windmill", label: "Runs", note: "Every hour", description: "Jobs that repeat on their own.", picture: <IllustrationWindmill /> },
  { id: "approval", label: "Approvals", note: "1 waiting", description: "What needs your yes.", picture: <IllustrationApproval /> },
  { id: "memory", label: "Memory", note: "84 notes", description: "What it keeps about your work.", picture: <IllustrationMemory /> },
];
const more = [
  { id: "checkpoint", label: "Checkpoints", note: "Saved at 9:41", description: "Places you can go back to.", picture: <IllustrationCheckpoint /> },
  { id: "consensus", label: "Decisions", note: "3 agree", description: "Where the agents met.", picture: <IllustrationConsensus /> },
];

/** Skies cover the whole slat. The other scenes float in the middle. */
const blinds = views.map(({ id, label, note, picture }) => ({ id, title: label, note, picture: id === "kites" || id === "windmill" ? picture : <div style={{ display: "grid", alignItems: "center", boxSizing: "border-box", padding: "0 6px 0 34px" }}>{picture}</div> }));

function Rail({ orientation }: { orientation?: "horizontal" }) {
  const [value, setValue] = useState("handoff");
  const all = [...views, ...more];
  const now = all.find((view) => view.id === value)!;
  const room = (
    <div key={value} className="rail-room" style={{ flex: 1, display: "grid", placeItems: "center", minWidth: 0, minHeight: 0 }}>
      <div style={{ width: "min(250px, 100%)" }} aria-hidden="true" inert>{now.picture}</div>
      <div style={{ textAlign: "center" }}><strong style={{ fontWeight: 550 }}>{now.label}</strong><p style={small}>{now.note}</p></div>
    </div>
  );
  const rail = <PreviewRail label={orientation ? "Your workspace, lying down" : "Your workspace"} orientation={orientation} items={all.map(({ picture, note, ...view }) => ({ ...view, preview: picture }))} value={value} onChange={setValue} />;
  return <div style={{ display: "flex", flexDirection: orientation ? "column" : "row", alignItems: "center", gap: 8, width: "100%", height: 300 }}>{orientation ? <>{room}{rail}</> : <>{rail}{room}</>}</div>;
}

function Slider({ start, ...props }: Omit<RangeSliderProps, "value" | "onChange"> & { start: number }) {
  const [value, setValue] = useState(start);
  return <RangeSlider {...props} value={value} onChange={setValue} />;
}

function DockSwitches() {
  const [on, setOn] = useState({ ask: true, night: false });
  return (
    <div style={{ display: "grid", gap: 12, padding: "2px 4px" }}>
      <Switch label="Ask before sending" checked={on.ask} onChange={(event) => setOn({ ...on, ask: event.target.checked })} />
      <Switch label="Work at night" checked={on.night} onChange={(event) => setOn({ ...on, night: event.target.checked })} />
    </div>
  );
}
function DockBudget() {
  return <div style={{ width: 268, padding: "2px 4px" }}><Slider label="Budget for today" start={40} max={100} step={5} variant="tank" format={(value) => `$${value}`} /></div>;
}
const row = (mark: ReactNode, title: string, text: string) => <div key={title} style={{ display: "flex", alignItems: "center", gap: 11, minWidth: 250 }}>{mark}<div><strong style={{ fontWeight: 500 }}>{title}</strong><p style={small}>{text}</p></div></div>;
const dock = [
  { id: "agents", label: "Agents", icon: <AgentIcon name="agent" />, content: <div style={{ display: "grid", gap: 11, padding: "2px 4px" }}>{row(<AgentMark name="Researcher" size={30} status="running" label={null} />, "Researcher", "Reading 12 papers")}{row(<AgentMark name="Publisher" size={30} status="waiting" label={null} />, "Publisher", "Waiting for your yes")}{row(<AgentMark name="Support" size={30} status="queued" label={null} />, "Support", "Resting until 9:00")}</div> },
  { id: "news", label: "News", badge: 2, icon: <AgentIcon name="stream" />, content: <div style={{ display: "grid", gap: 11, padding: "2px 4px" }}>{row(<AppLogo app="stripe" size={24} label={null} />, "Refund sent", "$84.00 to Ana, 2 min ago")}{row(<AppLogo app="github" size={24} label={null} />, "Release 3.2 is out", "14 issues closed")}</div> },
  { id: "rules", label: "Rules", icon: <AgentIcon name="guard" />, content: <DockSwitches /> },
  { id: "budget", label: "Budget", icon: <AgentIcon name="tokens" />, content: <DockBudget /> },
];

const models = [
  { id: "claude", name: "Claude", description: "Long and careful work", logo: <AiLogo brand="claude" size={16} label={null} /> },
  { id: "gemini", name: "Gemini", description: "Video and long documents", logo: <AiLogo brand="gemini" size={16} label={null} /> },
  { id: "deepseek", name: "DeepSeek", description: "Code at a low price", logo: <AiLogo brand="deepseek" size={16} label={null} /> },
];
function Tools() {
  const [active, setActive] = useState(["web"]);
  const [model, setModel] = useState("claude");
  return <ToolInput placeholder="What should I look into?" active={active} onActiveChange={setActive} models={{ options: models, value: model, onChange: setModel }} onSend={({ text, tools }) => sent(text, tools.length ? `With ${tools.join(" and ")}` : "Without tools")}
    tools={[{ id: "web", label: "Search", icon: <AgentIcon name="retrieve" size={18} /> }, { id: "files", label: "Files", icon: <AgentIcon name="source" size={18} /> }, { id: "code", label: "Run code", icon: <AgentIcon name="sandbox" size={18} /> }]} />;
}

const apps = [
  { id: "gmail", name: "Gmail", description: "Reads and drafts email", logo: <AppLogo app="gmail" size={20} label={null} /> },
  { id: "calendar", name: "Calendar", description: "Finds a free hour", logo: <AppLogo app="google-calendar" size={20} label={null} /> },
  { id: "notion", name: "Notion", description: "Looks in your notes", logo: <AppLogo app="notion" size={20} label={null} /> },
  { id: "slack", name: "Slack", description: "Asks your team", logo: <AppLogo app="slack" size={20} label={null} /> },
  { id: "github", name: "GitHub", description: "Opens issues and code", logo: <AppLogo app="github" size={20} label={null} /> },
];

function Mentions() {
  const [last, setLast] = useState({ text: "Find a free hour with Ana this week @Calendar", mentions: ["calendar"] });
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", minHeight: 330 }}>
      <Message key={last.text} from="user">
        <span style={{ display: "flex", alignItems: "center", gap: 10 }}>{last.mentions.map((id) => <span key={id} style={{ flex: "none" }}>{apps.find((app) => app.id === id)!.logo}</span>)}{last.text}</span>
      </Message>
      <MentionInput options={apps} onSend={setLast} />
    </div>
  );
}

function Pill() {
  const [last, setLast] = useState("Is the desk lamp back in stock?");
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", minHeight: 210 }}>
      <Message key={last} from="user">{last}</Message>
      <PillInput start={<AgentMark name="Support" size={26} label={null} />} placeholder="Write to Support" onSend={(text) => { setTimeout(() => setLast(text), 650); }} />
    </div>
  );
}

/** Stands in for a microphone and a speech to text service. */
function pretendToListen(heard: (text: string) => void, level: (volume: number) => void) {
  const words = "Book a table for four on Saturday, somewhere quiet near the office".split(" ");
  let tick = 0;
  const timer = setInterval(() => {
    tick++;
    const speaking = tick / 4 < words.length;
    level(speaking ? 0.25 + Math.abs(Math.sin(tick * 0.9) * Math.cos(tick * 0.37)) * 0.75 : 0.03);
    if (speaking && tick % 4 === 0) heard(words.slice(0, tick / 4 + 1).join(" "));
  }, 75);
  return () => clearInterval(timer);
}

function Depth() {
  const [depth, setDepth] = useState("careful");
  return <DepthInput value={depth} onChange={setDepth} onSend={({ text, depth }) => sent(text, `Going ${depth}`)} depths={[{ id: "quick", name: "Quick", hint: "A few seconds" }, { id: "careful", name: "Careful", hint: "About a minute" }, { id: "deep", name: "Deep", hint: "10 min, about $0.40" }]} />;
}

export const play: Examples = {
  "card-pocket": [["Press it to take the card out", <Pocket />], ["Frozen, close to its limit", <Pocket start />]],
  "streaming-answer": [["Press Try again to see it arrive", <Answer />], ["Before the first word", <StreamingAnswer mark={<AgentMark name="Researcher" size={30} label={null} />} name="Researcher" text="" streaming />]],
  "preview-rail": [["Move along the ticks", <Rail />], ["Lying down", <Rail orientation="horizontal" />]],
  "range-slider": [
    ["String", <Slider label="Freedom" start={60} format={(value) => `${value}%`} />],
    ["Wave", <Slider label="Volume" variant="wave" start={45} />],
    ["Tank", <Slider label="Monthly budget" variant="tank" start={320} max={500} step={10} format={(value) => `$${value}`} />],
    ["Bead", <Slider label="Agents at once" variant="bead" start={8} min={1} max={20} />],
    ["Ruler", <Slider label="Temperature" variant="ruler" start={0.7} max={2} step={0.05} format={(value) => value.toFixed(value % 0.5 ? 2 : 1)} />],
    ["Stops", <Slider label="How often" variant="stops" start={1} max={3} stops={["Daily", "Weekly", "Monthly", "Never"]} />],
  ],
  "picture-blinds": [["Move across the window", <PictureBlinds label="Your workspace" defaultOpen="windmill" items={blinds} onSelect={(id) => sent(`Opening ${views.find((view) => view.id === id)!.label}`)} />]],
  "kite-gallery": [["Move along the names", <KiteGallery label="Your workspace" defaultActive="kites" items={blinds.slice(0, 5)} />]],
  "pop-dock": [["Press one, then another", <div style={{ display: "grid", placeItems: "end center", width: "100%", height: 250 }}><PopDock defaultOpen="agents" items={dock} /></div>]],
  "tool-input": [["Turn on what it may use", <Tools />]],
  "pill-input": [["Write something and send it", <Pill />], ["A send that fails", <PillInput onSend={() => Promise.reject(new Error("offline"))} label="Message that fails" />]],
  "mention-input": [["Write @", <Mentions />]],
  "voice-input": [["Press the microphone", <VoiceInput onListen={pretendToListen} onSend={(text) => sent(text)} />]],
  "depth-input": [["Choose how deep it goes", <Depth />]],
};
