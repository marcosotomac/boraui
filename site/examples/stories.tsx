"use client";

import { useState, type ReactNode } from "react";
import { AiLogo } from "../../registry/boraui/ai-logo";
import type { PresentAgent } from "../../registry/boraui/agent-presence";
import { AppShell } from "../../registry/boraui/app-shell";
import { AppLogo, type AppName } from "../../registry/boraui/app-logo";
import type { AutonomyLevel } from "../../registry/boraui/autonomy-dial";
import { Button } from "../../registry/boraui/button";
import { ConnectorRing, type Connector } from "../../registry/boraui/connector-ring";
import { CreateAgentScreen } from "../../registry/boraui/create-agent-screen";
import { DayBrief, type BriefEvent } from "../../registry/boraui/day-brief";
import { DecisionDeck, type Decision } from "../../registry/boraui/decision-deck";
import { HomeScreen } from "../../registry/boraui/home-screen";
import { LaunchPage } from "../../registry/boraui/launch-page";
import { MarginReview, type MarginSuggestion } from "../../registry/boraui/margin-review";
import { NotFoundPage } from "../../registry/boraui/not-found-page";
import { toast } from "../../registry/boraui/toast";
import { Desktop } from "../desktop";
import { useAcme } from "./acme";
import { useRichComposer } from "./chat";
import { wait, type Examples } from "./shared";

const say = (title: string) => () => void toast({ title });
const logo = (app: AppName, size = 18) => <AppLogo app={app} size={size} />;

const night: BriefEvent[] = [
  { id: "1", time: "19:20", agent: "Support", title: "Answered the last 14 tickets", detail: "Two customers wrote back to say thanks", logo: logo("gmail") },
  { id: "2", time: "22:45", agent: "Researcher", title: "Compared three competitors", detail: "The notes are in the pricing folder", logo: logo("notion") },
  { id: "3", time: "02:10", agent: "Billing", title: "Couldn’t match two invoices", detail: "The totals differ by $12.40", status: "error", logo: logo("stripe"), action: { label: "See them", onClick: say("Opening the invoices") } },
  { id: "4", time: "05:50", agent: "Writer", title: "Finished the launch post", detail: "Second version, 420 words", logo: logo("google-drive") },
  { id: "5", time: "08:05", agent: "Publisher", title: "Would like to publish it", detail: "It’s waiting for your yes", status: "waiting", logo: logo("slack"), action: { label: "Review", onClick: say("Opening the post") } },
];

const pending: Decision[] = [
  { id: "refund", agent: "Billing", title: "Refund $48.00 to Ana?", description: "Her jacket arrived damaged.", logo: logo("stripe", 22), details: [{ label: "Order", value: "10482" }, { label: "Customer since", value: "2023" }], approveLabel: "Refund" },
  { id: "post", agent: "Publisher", title: "Publish the launch post?", description: "It goes to 2,140 subscribers.", logo: logo("outlook", 22), details: [{ label: "Length", value: "420 words" }], approveLabel: "Publish" },
  { id: "meeting", agent: "Planner", title: "Move Friday’s review to Monday?", description: "Two people can’t make it.", logo: logo("google-calendar", 22), details: [{ label: "New time", value: "Mon, 10:00" }], approveLabel: "Move it" },
  { id: "issue", agent: "Analyst", title: "Open an issue for the slow page?", description: "The checkout takes 4.1 s on phones.", logo: logo("linear", 22), approveLabel: "Open it" },
];

function Deck({ flaky }: { flaky?: boolean }) {
  return <DecisionDeck decisions={flaky ? pending.slice(0, 1) : pending} onUndo={() => {}} onAnswer={async () => { await wait(500); if (flaky) throw new Error("offline"); }} />;
}

const text = [
  { id: "intro", text: "We are very excited to announce that, after many months of hard work, replies are now two times faster than they were before." },
  { id: "how", text: "Support reads the whole thread first, so customers don’t repeat themselves." },
  { id: "price", text: "The new plan costs $20 and includes everything." },
  { id: "end", text: "Tell us what you think. We read every message." },
];
const ideas: MarginSuggestion[] = [
  { id: "a", blockId: "intro", agent: "Editor", reason: "gets to the point sooner.", text: "Replies are now two times faster." },
  { id: "b", blockId: "price", agent: "Billing", reason: "adds what people will ask first.", text: "The new plan costs $20 a month, for each person, and includes everything." },
  { id: "c", blockId: "end", agent: "Support", reason: "wonders if you can answer that many. Last launch brought 340 messages." },
];
function Review() {
  const [blocks, setBlocks] = useState(text);
  const [suggestions, setSuggestions] = useState(ideas);
  const drop = (id: string) => setSuggestions((all) => all.filter((item) => item.id !== id));
  return (
    <MarginReview
      title="Faster replies"
      blocks={blocks}
      suggestions={suggestions}
      onAccept={(item) => { setBlocks((all) => all.map((block) => (block.id === item.blockId ? { ...block, text: item.text! } : block))); drop(item.id); }}
      onDismiss={(item) => drop(item.id)}
    />
  );
}

const apps: Connector[] = [
  { id: "gmail", app: "gmail", connected: true, can: "Reads threads and drafts replies", account: "ana@example.com" },
  { id: "slack", app: "slack", connected: true, can: "Answers when someone mentions it", account: "Acme workspace" },
  { id: "calendar", app: "google-calendar", connected: false, can: "Finds a free hour and suggests it" },
  { id: "notion", app: "notion", connected: true, can: "Looks things up in the handbook", account: "Handbook only" },
  { id: "stripe", app: "stripe", connected: false, can: "Checks payments, never moves money" },
  { id: "github", app: "github", connected: false, can: "Reads issues and links to them" },
  { id: "outlook", app: "outlook", connected: false, can: "Reads threads and drafts replies" },
  { id: "drive", app: "google-drive", connected: false, can: "Opens the files you share with it" },
];
function Ring() {
  const [connectors, setConnectors] = useState(apps);
  const set = (connected: boolean) => async (item: Connector) => {
    await wait(1100);
    setConnectors((all) => all.map((other) => (other.id === item.id ? { ...other, connected } : other)));
  };
  return <ConnectorRing agent="Support" connectors={connectors} onConnect={set(true)} onDisconnect={set(false)} />;
}

const levels: AutonomyLevel[] = [
  { value: "ask", label: "Ask first", description: "It prepares everything and waits for your yes.", alone: ["Reading", "Drafting"], asks: ["Sending", "Spending"] },
  { value: "routine", label: "Routine", description: "It handles what can be undone.", alone: ["Replies", "Refunds under $50"], asks: ["Anything larger"] },
  { value: "full", label: "Full", description: "It acts within a daily limit and reports back.", alone: ["Replies", "Refunds"], asks: ["Going over the limit"] },
];

const team: PresentAgent[] = [
  { name: "Publisher", status: "waiting", activity: "Would like to publish the post" },
  { name: "Researcher", status: "running", activity: "Reading three competitors" },
  { name: "Writer", status: "success" },
  { name: "Support", status: "success" },
];

const page = (node: ReactNode) => <Desktop height={900} url="acme.com"><div tabIndex={0} role="group" aria-label="Page preview" style={{ height: "100%", overflow: "hidden auto" }}>{node}</div></Desktop>;
function InShell({ title, children }: { title: string; children: ReactNode }) {
  const shell = useAcme(title === "Today" ? "today" : "");
  return <Desktop><AppShell {...shell} title={title}>{children}</AppShell></Desktop>;
}
const stage = (node: ReactNode) => <div className="frame">{node}</div>;

function ShellDemo() {
  const shell = useAcme("plan");
  return <Desktop height={720}><AppShell {...shell} title="Launch plan" actions={<Button size="sm" variant="secondary">Share</Button>} panel={<p className="quiet" style={{ padding: 24 }}>Details go here.</p>}><p className="quiet" style={{ padding: 24 }}>Your page goes here.</p></AppShell></Desktop>;
}

function Morning() {
  const composer = useRichComposer();
  return (
  <InShell title="Today">
    <HomeScreen
      greeting="Good morning, Ana"
      composer={{ ...composer, accept: "image/*,.pdf" }}
      agents={team}
      onAgentsClick={say("Opening the team")}
      brief={{ title: "While you were away", events: night }}
      decisions={pending}
      onAnswer={() => wait(400)}
      onUndo={() => {}}
      onAsk={async ({ text: ask }) => { await wait(400); toast({ title: `Started: ${ask}`, tone: "success" }); }}
      ideas={[
        { label: "Clear my inbox", agent: "Support", logo: logo("gmail"), onClick: say("Support is reading your inbox") },
        { label: "Prepare Monday’s meeting", agent: "Planner", logo: logo("google-calendar"), onClick: say("Planner is on it") },
        { label: "Summarize this week", agent: "Analyst", logo: logo("slack"), onClick: say("Analyst is on it") },
      ]}
    />
  </InShell>
  );
}

export const stories: Examples = {
  "app-shell": [["Narrow the sidebar, or change place", <ShellDemo />]],
  "connector-ring": [["Connect something", <Ring />]],
  "day-brief": [["Relive the night", <DayBrief title="While you were away" events={night} />], ["One event", <DayBrief title="This afternoon" events={[{ ...night[1], time: "15:30" }]} />]],
  "decision-deck": [["Drag a card, or use the buttons", <Deck />], ["The answer isn’t saved", <Deck flaky />], ["Nothing left", <DecisionDeck decisions={[]} onAnswer={() => {}} />]],
  "margin-review": [["Wake somebody in the margin", <Review />]],
  "home-screen": [["Start the day", <Morning />]],
  "create-agent-screen": [["Give it a name", <InShell title="New agent"><CreateAgentScreen levels={levels} defaultValue={{ autonomy: "routine" }} onCreate={() => wait(1800)} next={(agent) => <Button size="lg" onClick={say(`${agent.name} says hello`)}>Say hello</Button>} /></InShell>]],
  "launch-page": [["Scroll through the night", page(
    <LaunchPage
      brand="Acme"
      links={[{ label: "Agents", href: "#agents" }, { label: "Pricing", href: "#pricing" }]}
      headline={["Your new", { character: "crest", hue: "teal" }, "team works", { character: "peaks", hue: "violet" }, "while you", { character: "puff", hue: "blue" }, "sleep"]}
      description="Agents that answer customers, chase invoices and write things down. They ask before anything that matters."
      action={<Button size="lg" onClick={say("Welcome to Acme")}>Meet your first agent</Button>}
      logos={{ label: "Works inside the tools you have", items: [logo("gmail", 26), logo("outlook", 26), logo("slack", 26), logo("notion", 26), logo("stripe", 26), logo("github", 26), <AiLogo key="claude" brand="claude" size={26} />, <AiLogo key="codex" brand="codex" size={26} />, <AiLogo key="deepseek" brand="deepseek" size={26} />, <AiLogo key="kimi" brand="kimi" size={26} />] }}
      stories={[
        { time: "22:30", title: "You leave them the keys", text: "Tie in an app before bed and see exactly what each agent may do with it.", agent: { character: "drop", hue: "teal" }, demo: <Ring /> },
        { time: "02:15", title: "Nothing big without you", text: "What needs a yes waits in a small pile. Flick right to approve, left for not now.", agent: { character: "peaks", hue: "violet" }, demo: <Deck /> },
        { time: "06:40", title: "Wake up to finished work", text: "Every morning opens with the night’s story. Walk through it hour by hour.", agent: { character: "puff", hue: "blue" }, demo: <DayBrief title="Last night" events={night} /> },
      ]}
      closing="Good morning. It’s done."
      footer="Acme is a made-up company for this example. The logos belong to their owners."
    />,
  )]],
  "not-found-page": [["A little lost", stage(<NotFoundPage action={<Button size="lg" onClick={say("Going home")}>Take me home</Button>} />)]],
};
