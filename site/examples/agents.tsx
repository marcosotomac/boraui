"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AgentMark, agentCharacters } from "../../registry/boraui/agent-mark";
import { AgentPresence, type PresentAgent } from "../../registry/boraui/agent-presence";
import { AgentTree, type AgentNode } from "../../registry/boraui/agent-tree";
import { ApprovalCard } from "../../registry/boraui/approval-card";
import { AgentRoom, type RoomAgent } from "../../registry/boraui/agent-room";
import { AiLogo, aiBrandName, aiBrands } from "../../registry/boraui/ai-logo";
import { AppLogo, appNames, appTitle } from "../../registry/boraui/app-logo";
import { TechLogo, techNames, techTitle } from "../../registry/boraui/tech-logo";
import { AutonomyDial, type AutonomyLevel } from "../../registry/boraui/autonomy-dial";
import { Button } from "../../registry/boraui/button";
import { ContextMeter } from "../../registry/boraui/context-meter";
import { FileDiff } from "../../registry/boraui/file-diff";
import { HandoffCard } from "../../registry/boraui/handoff-card";
import { HoldButton } from "../../registry/boraui/hold-button";
import { SoftSend } from "../../registry/boraui/soft-send";
import { RunReplay, type ReplayEvent } from "../../registry/boraui/run-replay";
import { StatusIcon, type Status } from "../../registry/boraui/status-icon";
import { TaskPlan } from "../../registry/boraui/task-plan";
import { ToolCall } from "../../registry/boraui/tool-call";
import { TraceWaterfall, type TraceSpan } from "../../registry/boraui/trace-waterfall";
import { useLoop, wait, type Examples } from "./shared";

function RunningCall() {
  const [startedAt, setStartedAt] = useState<number>();
  useEffect(() => setStartedAt(Date.now()), []);
  return <ToolCall title="Read invoice.pdf" summary="Page 3 of 8" status="running" startedAt={startedAt} input={{ file: "invoice.pdf" }} />;
}

function FailingCall() {
  const [startedAt, setStartedAt] = useState<number>();
  useEffect(() => {
    if (!startedAt) return;
    const timer = setTimeout(() => setStartedAt(undefined), 1800);
    return () => clearTimeout(timer);
  }, [startedAt]);
  return <ToolCall title="Send email" summary="ana@example.com" status={startedAt ? "running" : "error"} startedAt={startedAt} durationMs={1800} error="The mail server didn’t answer." onRetry={() => setStartedAt(Date.now())} input={{ to: "ana@example.com", subject: "Your invoice" }} />;
}

function FlakyApproval() {
  const [tries, setTries] = useState(0);
  return (
    <ApprovalCard
      title="Send 214 invoices?"
      description="The first try fails on purpose."
      approveLabel="Send"
      denyLabel="Cancel"
      onApprove={async () => {
        await wait(700);
        setTries(tries + 1);
        if (tries === 0) throw new Error("offline");
      }}
      onDeny={() => {}}
    />
  );
}

const steps = ["Read the current page", "Compare three competitors", "Draft the headline", "Ask for approval"];
function LivePlan() {
  const [step] = useLoop([1800, 2200, 2000, 2600, 2400]);
  const status = (index: number): Status => (index < step ? "success" : index === step ? (index === 3 ? "waiting" : "running") : "queued");
  return <TaskPlan title="Launch the pricing page" tasks={steps.map((title, index) => ({ id: title, title, status: status(index) }))} />;
}

export const agents: AgentNode[] = [
  {
    id: "lead", name: "Lead", task: "Launch the pricing page", status: "running", durationMs: 18_400, cost: 0.061,
    children: [
      { id: "research", name: "Researcher", task: "Compare three competitors", status: "success", durationMs: 8200, cost: 0.042 },
      {
        id: "writer", name: "Writer", task: "Draft the copy", status: "running", durationMs: 6100, cost: 0.018,
        children: [{ id: "editor", name: "Editor", task: "Check the tone", status: "queued" }],
      },
      { id: "publisher", name: "Publisher", task: "Wants to publish", status: "waiting", durationMs: 1900, cost: 0.004 },
    ],
  },
];

export const spans: TraceSpan[] = [
  { id: "lead", name: "Lead", kind: "agent", start: 0, end: 18_400 },
  { id: "plan", parentId: "lead", name: "Plan the work", kind: "model", start: 0, end: 2300 },
  { id: "research", parentId: "lead", name: "Researcher", kind: "agent", start: 2300, end: 10_500 },
  { id: "search", parentId: "research", name: "Search the web", kind: "tool", start: 2600, end: 5400 },
  { id: "fetch", parentId: "research", name: "Read example.com", kind: "tool", start: 5400, end: 6900, error: true },
  { id: "summary", parentId: "research", name: "Summarize", kind: "model", start: 6900, end: 10_500 },
  { id: "writer", parentId: "lead", name: "Writer", kind: "agent", start: 10_500, end: 16_600 },
  { id: "draft", parentId: "writer", name: "Draft the copy", kind: "model", start: 10_700, end: 16_400 },
];

export const contextParts = [
  { label: "Conversation", tokens: 64_200 },
  { label: "Files", tokens: 38_400 },
  { label: "Tools", tokens: 14_800 },
  { label: "Instructions", tokens: 6100 },
  { label: "Memory", tokens: 2300 },
];

const patch = `@@ -12,7 +12,8 @@ export function cartTotal(items: Item[]) {
   const subtotal = sum(items);
   const tax = taxFor(subtotal);
-  return subtotal + tax + tax;
+  // Tax was added twice
+  return subtotal + tax;
 }
 
 export function shipping(total: number) {`;

function SelectableTree() {
  const [selected, setSelected] = useState("writer");
  return <AgentTree agents={agents} selectedId={selected} onSelect={(agent) => setSelected(agent.id)} />;
}

const nothing = () => {};

const team: PresentAgent[] = [
  { name: "Lead", status: "running", activity: "Launching the pricing page" },
  { name: "Researcher", status: "success" },
  { name: "Writer", status: "running", activity: "Drafting the copy" },
  { name: "Publisher", status: "waiting", activity: "Wants to publish the page" },
  { name: "Billing", status: "queued" },
];

const levels: AutonomyLevel[] = [
  { value: "suggest", label: "Suggest", description: "It proposes. You do the work.", alone: ["Read orders"], asks: ["Everything else"] },
  { value: "ask", label: "Ask first", description: "It prepares each action and waits for your yes.", alone: ["Read orders", "Draft replies"], asks: ["Send replies", "Refunds"] },
  { value: "safe", label: "Routine", description: "It handles what can be undone and asks about the rest.", alone: ["Reply to customers", "Refunds under $50"], asks: ["Larger refunds", "Closing accounts"] },
  { value: "free", label: "Full", description: "It acts within the daily limit and reports afterwards.", alone: ["Replies", "Refunds", "Closing accounts"], asks: ["Going over the limit"] },
];
function Dial() {
  const [value, setValue] = useState("safe");
  return <AutonomyDial levels={levels} value={value} onChange={setValue} />;
}

const carried = [{ label: "Competitor notes", detail: "3 pages" }, { label: "Current page", detail: "/pricing" }, { label: "Budget left", detail: "$0.80" }];
function LiveHandoff() {
  const [step] = useLoop([3200, 3600]);
  return <HandoffCard from="Researcher" to="Writer" task="Write the pricing page copy" reason="The comparison is done. The next step needs a writer." carries={carried} status={step ? "accepted" : "passing"} />;
}

const moments: ReplayEvent[] = [
  { id: "1", at: 0, agent: "Lead", title: "Planned the work", detail: "4 steps" },
  { id: "2", at: 2300, agent: "Researcher", title: "Searched the web", detail: "12 results" },
  { id: "3", at: 5400, agent: "Researcher", title: "Couldn’t open example.com", detail: "it didn’t answer", status: "error" },
  { id: "4", at: 6900, agent: "Researcher", title: "Compared three competitors" },
  { id: "5", at: 10_500, agent: "Writer", title: "Drafted the copy", detail: "second version" },
  { id: "6", at: 16_600, agent: "Publisher", title: "Asked to publish", detail: "waiting for you", status: "waiting" },
];

function Room() {
  const [step] = useLoop([3400, 3800, 3800, 5200]);
  const pass = [undefined, { id: "brief", from: "claude", to: "gemini", label: "The plan" }, { id: "notes", from: "gemini", to: "codex", label: "3 failing cases" }, { id: "patch", from: "codex", to: "antigravity", label: "The patch" }][step];
  const at = (index: number, activity: string): Pick<RoomAgent, "status" | "activity"> => (step === index ? { status: "running", activity } : { status: step > index ? "success" : "queued" });
  return (
    <AgentRoom
      label="Four agents fixing the checkout"
      pass={pass}
      agents={[
        { id: "claude", name: "Claude", logo: <AiLogo brand="claude" label={null} />, ...at(0, "Planning the checkout fix") },
        { id: "gemini", name: "Gemini", logo: <AiLogo brand="gemini" label={null} />, ...at(1, "Reading 40 pages of logs") },
        { id: "codex", name: "Codex", logo: <AiLogo brand="codex" label={null} />, ...at(2, "Writing the patch") },
        { id: "antigravity", name: "Antigravity", logo: <AiLogo brand="antigravity" label={null} />, status: step === 3 ? "waiting" : "queued", activity: step === 3 ? "It works in the browser. Ship it?" : undefined },
      ]}
    />
  );
}

function Again({ children }: { children: (key: number) => ReactNode }) {
  const [run, setRun] = useState(0);
  return <div className="center" style={{ width: "100%" }}>{children(run)}<Button size="sm" variant="ghost" onClick={() => setRun(run + 1)}>Start over</Button></div>;
}

export const agentExamples: Examples = {
  "tech-logo": [["All of them", <div className="marks">{techNames.map((tech) => <span key={tech}><TechLogo tech={tech} size={36} label={null} />{techTitle(tech)}</span>)}</div>]],
  "app-logo": [["All of them", <div className="marks">{appNames.map((app) => <span key={app}><AppLogo app={app} size={36} label={null} />{appTitle(app)}</span>)}</div>]],
  "ai-logo": [["All of them", <div className="marks">{aiBrands.map((brand) => <span key={brand}><AiLogo brand={brand} size={36} label={null} />{aiBrandName(brand)}</span>)}</div>]],
  "agent-room": [
    ["Work changes hands", <Room />],
    ["Pick someone", <AgentRoom label="Quiet room" agents={[{ id: "a", name: "Support", logo: <AiLogo brand="openai" label={null} />, status: "success", activity: "Closed 14 tickets" }, { id: "b", name: "Billing", logo: <AiLogo brand="kimi" label={null} />, status: "running", activity: "Checking two invoices" }, { id: "c", name: "Analyst", logo: <AiLogo brand="deepseek" label={null} />, status: "error", activity: "Couldn’t read the report" }]} />],
  ],
  "hold-button": [
    ["Hold it", <Again>{(key) => <HoldButton key={key} tone="danger" doneLabel="Backups deleted" onConfirm={() => wait(900)}>Delete 3 backups</HoldButton>}</Again>],
    ["A lighter one", <Again>{(key) => <HoldButton key={key} holdMs={700} doneLabel="Published" onConfirm={() => wait(700)}>Publish the page</HoldButton>}</Again>],
    ["It fails", <HoldButton onConfirm={async () => { await wait(600); throw new Error("offline"); }}>Send 214 invoices</HoldButton>],
  ],
  "soft-send": [["Catch it", <Again>{(key) => <SoftSend key={key} agent="Support" title="Reply to Ana" to="ana@example.com" logo={<AppLogo app="gmail" size={24} />} seconds={8} onSend={() => wait(700)} />}</Again>]],
  "agent-mark": [
    ["The twelve characters", <div className="marks">{agentCharacters.map((character, index) => <span key={character}><AgentMark name={character} character={character} hue={(["blue", "pink", "teal", "violet", "green", "ink"] as const)[(index * 5 + Math.floor(index / 6)) % 6]} size={52} label={null} status={index % 3 === 0 ? "running" : undefined} />{character}</span>)}</div>],
    ["States", <div className="marks">{(["running", "waiting", "error", "queued", "success"] as const).map((status) => <span key={status}><AgentMark name="Writer" size={48} label={null} status={status} />{{ running: "Running", waiting: "Waiting", error: "Failed", queued: "Queued", success: "Done" }[status]}</span>)}</div>],
    ["Sizes", <div className="row">{[20, 28, 40, 64].map((size) => <AgentMark key={size} name="Researcher" size={size} />)}</div>],
  ],
  "agent-presence": [
    ["One needs you", <AgentPresence agents={team} />],
    ["All working", <AgentPresence agents={team.filter((agent) => agent.status === "running")} />],
    ["Quiet", <AgentPresence agents={[{ name: "Support", status: "success" }, { name: "Analyst", status: "success" }]} />],
  ],
  "handoff-card": [
    ["Live", <LiveHandoff />],
    ["Sent back", <HandoffCard from="Writer" to="Publisher" task="Publish the pricing page" status="returned" reason="The annual price is missing, so it can’t go live yet." />],
  ],
  "autonomy-dial": [["Choose a level", <Dial />], ["Locked", <AutonomyDial label="Set by your organization" levels={levels.slice(0, 3)} value="ask" onChange={nothing} disabled />]],
  "run-replay": [["Press play, or pick a moment", <RunReplay events={moments} durationMs={18_400} />]],
  "tool-call": [
    ["Running and failed", <div className="stack"><RunningCall /><FailingCall /></div>],
    ["Queued", <ToolCall title="Update the CRM" status="queued" />],
    ["Done, details open", <ToolCall title="Search the docs" summary="12 results" status="success" durationMs={840} defaultOpen input={{ query: "refund policy", limit: 12 }} output="Refunds are accepted within 30 days of delivery." />],
    ["Long content", <ToolCall title="Compare the pricing pages of our five closest competitors" summary="https://example.com/a/very/long/path/that/does/not/fit" status="success" durationMs={74_000} output={{ note: "x".repeat(160) }} />],
  ],
  "approval-card": [
    ["Waiting", <ApprovalCard title="Refund $48.00 to Ana?" description="The money goes back to the original card." details={[{ label: "Order", value: "10482" }, { label: "Reason", value: "Arrived damaged" }]} approveLabel="Refund" rememberLabel="Allow refunds under $50 without asking" onApprove={() => wait(700)} onDeny={nothing} />],
    ["Destructive", <ApprovalCard title="Delete 3 backups?" description="They can’t be recovered." approveLabel="Delete backups" denyLabel="Keep them" destructive onApprove={() => wait(700)} onDeny={nothing} />],
    ["Answer fails, then works", <FlakyApproval />],
    ["Expired", <ApprovalCard title="Publish the changelog?" status="expired" onApprove={nothing} onDeny={nothing} />],
  ],
  "task-plan": [["Live", <LivePlan />], ["A step failed", <TaskPlan tasks={[{ id: "1", title: "Export the customers", status: "success" }, { id: "2", title: "Upload the file", status: "error", note: "The storage is full." }, { id: "3", title: "Send the link", status: "skipped" }]} />]],
  "agent-tree": [["Select an agent", <SelectableTree />], ["One agent", <AgentTree label="One agent" agents={[{ id: "solo", name: "Support", task: "Answer the queue", status: "success", durationMs: 3200, cost: 0.011 }]} />]],
  "trace-waterfall": [["A finished run", <TraceWaterfall spans={spans} />], ["Nothing yet", <TraceWaterfall spans={[]} />]],
  "context-meter": [["Room left", <ContextMeter limit={200_000} parts={contextParts} />], ["Almost full", <ContextMeter limit={150_000} parts={contextParts} action={{ label: "Compact", onClick: nothing }} />]],
  "file-diff": [["A fix", <FileDiff file="src/checkout/cart-total.ts" diff={patch} />], ["No changes", <FileDiff file="README.md" diff="" />]],
  "status-icon": [["Every state", <div className="legend">{(["queued", "running", "waiting", "success", "error", "skipped"] as const).map((status) => <span key={status}><StatusIcon status={status} label={null} />{{ queued: "Queued", running: "Running", waiting: "Waiting for you", success: "Done", error: "Failed", skipped: "Skipped" }[status]}</span>)}</div>]],
};
