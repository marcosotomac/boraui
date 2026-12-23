"use client";

import { useEffect, useState } from "react";
import { AgentConsensus, type ConsensusProposal } from "../../registry/boraui/agent-consensus";
import { AgentCrew, type CrewMember } from "../../registry/boraui/agent-crew";
import { AppShell } from "../../registry/boraui/app-shell";
import { ApprovalsScreen, type ApprovalHistoryItem, type GuardrailRule } from "../../registry/boraui/approvals-screen";
import { Badge } from "../../registry/boraui/badge";
import { Button } from "../../registry/boraui/button";
import { ChangeSummary, type ChangedFile } from "../../registry/boraui/change-summary";
import { CheckpointTree, type Checkpoint } from "../../registry/boraui/checkpoint-tree";
import { IllustrationCheckpoint } from "../../registry/boraui/illustration-checkpoint";
import { IllustrationConsensus } from "../../registry/boraui/illustration-consensus";
import { ModelPicker, type ModelOption } from "../../registry/boraui/model-picker";
import { RunsScreen, type RunRecord } from "../../registry/boraui/runs-screen";
import { StaggerList } from "../../registry/boraui/stagger-list";
import { TokenFlow } from "../../registry/boraui/token-flow";
import { TokenStream } from "../../registry/boraui/token-stream";
import { Desktop } from "../desktop";
import { useAcme } from "./acme";
import { agents, contextParts, spans } from "./agents";
import { wait, type Examples } from "./shared";

const initialCheckpoints: Checkpoint[] = [
  { id: "cp-1", label: "Read checkout module", agent: "Researcher", brand: "claude", app: "github", summary: "Mapped tax and shipping functions across 4 files.", time: "6 min ago", filesChanged: 0, tokens: 12_400 },
  { id: "cp-2", parentId: "cp-1", label: "Draft tax rounding fix", agent: "Writer", brand: "codex", app: "github", summary: "Removed duplicate tax line in cartTotal.", time: "4 min ago", filesChanged: 2, tokens: 28_900 },
  { id: "cp-3", parentId: "cp-2", label: "Try currency cache", agent: "Writer", brand: "codex", app: "stripe", summary: "Added FX cache layer; 2 edge tests failed.", time: "2 min ago", filesChanged: 4, tokens: 46_200 },
  { id: "cp-4", parentId: "cp-2", branch: "clean-fix", label: "Isolated rounding patch", agent: "Editor", brand: "claude", app: "linear", summary: "Kept cartTotal pure and added 6 regression tests.", time: "Just now", filesChanged: 2, tokens: 34_100 },
];

function CheckpointsDemo() {
  const [items, setItems] = useState(initialCheckpoints);
  const [current, setCurrent] = useState("cp-4");
  return (
    <CheckpointTree
      checkpoints={items}
      currentId={current}
      onRewind={async (cp) => {
        await wait(450);
        setCurrent(cp.id);
      }}
      onFork={async (cp) => {
        await wait(450);
        const id = `cp-fork-${items.length + 1}`;
        setItems((prev) => [
          ...prev,
          { id, parentId: cp.id, branch: `fork-${prev.length}`, label: `Branch from ${cp.label}`, agent: "Lead", brand: "gemini", app: cp.app, summary: "Fresh workspace branched cleanly from snapshot.", time: "Just now", filesChanged: cp.filesChanged, tokens: cp.tokens },
        ]);
        setCurrent(id);
      }}
    />
  );
}

const proposals: ConsensusProposal[] = [
  {
    id: "p1",
    agent: "Architect",
    brand: "claude",
    role: "Claude Opus",
    summary: "Keep tokens in CSS custom properties and zero runtime dependencies.",
    points: ["Works with Tailwind or plain CSS", "Single-file copy with no build plugin"],
    confidence: 94,
    aligned: true,
  },
  {
    id: "p2",
    agent: "Reviewer",
    brand: "codex",
    role: "Codex",
    summary: "Use native popover and dialog primitives for top-layer overlays.",
    points: ["Eliminates z-index bugs", "Focus trapping and Escape work natively"],
    risk: "Older Safari needs a fallback guard on showPopover.",
    confidence: 88,
    aligned: true,
  },
  {
    id: "p3",
    agent: "Designer",
    brand: "gemini",
    role: "Gemini Pro",
    summary: "Use wind-gust motion curves and custom duotone glyphs throughout.",
    points: ["Signature tactile feedback on state transitions", "Full prefers-reduced-motion quiet mode"],
    confidence: 82,
  },
];

const catalogModels: ModelOption[] = [
  { id: "claude-opus", name: "Claude Opus", brand: "claude", provider: "Anthropic", description: "Deep reasoning, architecture and careful refactors.", contextWindow: 200_000, cost: "$15 / 1M", speed: "deep", capabilities: ["Reasoning", "Tools", "Vision"] },
  { id: "codex", name: "Codex", brand: "codex", provider: "OpenAI", description: "Fast multi-file editing and terminal verification.", contextWindow: 192_000, cost: "$5 / 1M", speed: "balanced", capabilities: ["Tools", "Code"] },
  { id: "gemini-pro", name: "Gemini Pro", brand: "gemini", provider: "Google", description: "Long-context synthesis across repos and media.", contextWindow: 1_000_000, cost: "$3.50 / 1M", speed: "balanced", capabilities: ["1M ctx", "Vision", "Tools"] },
  { id: "deepseek-r", name: "DeepSeek Reasoner", brand: "deepseek", provider: "DeepSeek", description: "Step-by-step math and algorithmic debugging.", contextWindow: 128_000, cost: "$0.55 / 1M", speed: "deep", capabilities: ["Reasoning"] },
  { id: "kimi", name: "Kimi", brand: "kimi", provider: "Moonshot", description: "Long documents and crisp everyday answers.", contextWindow: 256_000, cost: "$1.20 / 1M", speed: "fast", capabilities: ["Tools", "Fast"] },
];

function ModelPickerDemo() {
  const [model, setModel] = useState("claude-opus");
  const current = catalogModels.find((m) => m.id === model) ?? catalogModels[0];
  return (
    <div className="stack">
      <ModelPicker models={catalogModels} value={model} onChange={setModel} />
      <p className="soft-text" style={{ margin: 0, fontSize: 12 }}>
        Active: <strong>{current.name}</strong> ({current.provider}) · {current.cost}
      </p>
    </div>
  );
}

function LiveTokenFlowDemo() {
  const [streaming, setStreaming] = useState(true);
  const [output, setOutput] = useState(1420);
  useEffect(() => {
    if (!streaming) return;
    const timer = setInterval(() => setOutput((n) => (n > 2800 ? 1100 : n + 74)), 900);
    return () => clearInterval(timer);
  }, [streaming]);
  return (
    <div className="stack">
      <TokenFlow
        input={14_200}
        cached={38_600}
        reasoning={4_180}
        output={output}
        tokensPerSec={streaming ? 86 : 92}
        ttftMs={340}
        cost={0.0412}
        streaming={streaming}
      />
      <div>
        <Button size="sm" variant="secondary" onClick={() => setStreaming((s) => !s)}>
          {streaming ? "Pause stream" : "Resume stream"}
        </Button>
      </div>
    </div>
  );
}

const initialCrew: CrewMember[] = [
  { id: "lead", name: "Lead", role: "Orchestrator", task: "Coordinate pricing page launch and verify accessibility.", status: "running", model: "Claude Opus", brand: "claude", apps: ["linear", "github", "slack"], durationMs: 18_400, cost: 0.061 },
  { id: "writer", name: "Writer", role: "Copy & Docs", task: "Draft concise changelog notes from merged diffs.", status: "running", model: "Gemini Pro", brand: "gemini", apps: ["notion", "figma"], durationMs: 9_200, cost: 0.024 },
  { id: "publisher", name: "Publisher", role: "Deploy", task: "Waiting for sign-off to publish /pricing.", status: "waiting", model: "Codex", brand: "codex", apps: ["github", "stripe"], durationMs: 4_100, cost: 0.011 },
  { id: "crawler", name: "Scout", role: "Research", task: "Fetch competitor comparison table timed out.", status: "error", model: "Kimi", brand: "kimi", apps: ["google-drive", "gmail"], durationMs: 6_300, cost: 0.008 },
];

function CrewDemo() {
  const [members, setMembers] = useState(initialCrew);
  const [selected, setSelected] = useState("lead");
  return (
    <AgentCrew
      title="Launch crew"
      members={members}
      selectedId={selected}
      onSelect={(member) => setSelected(member.id)}
      onInterrupt={async (member) => {
        await wait(350);
        setMembers((all) => all.map((m) => (m.id === member.id ? { ...m, status: "skipped", task: "Paused by operator." } : m)));
      }}
      onResume={async (member) => {
        await wait(350);
        setMembers((all) => all.map((m) => (m.id === member.id ? { ...m, status: "running", task: "Retrying task cleanly." } : m)));
      }}
    />
  );
}

const sampleFiles: ChangedFile[] = [
  {
    file: "src/checkout/cart-total.ts",
    status: "modified",
    summary: "Fix duplicate tax calculation on multi-item carts.",
    diff: `@@ -12,7 +12,8 @@ export function cartTotal(items: Item[]) {
   const subtotal = sum(items);
   const tax = taxFor(subtotal);
-  return subtotal + tax + tax;
+  // Tax was added twice
+  return subtotal + tax;
 }`,
  },
  {
    file: "tests/cart-total.test.ts",
    status: "added",
    summary: "Add regression test for single and multi-item tax totals.",
    diff: `@@ -0,0 +1,6 @@
+import { expect, test } from "vitest";
+import { cartTotal } from "../src/checkout/cart-total";
+
+test("applies tax once", () => {
+  expect(cartTotal([{ price: 100 }])).toBe(108);
+});`,
  },
];

function ChangeSummaryDemo() {
  const [files, setFiles] = useState(sampleFiles);
  return (
    <ChangeSummary
      title="Fix double tax calculation"
      author="Writer"
      brand="codex"
      app="github"
      files={files}
      onRevertFile={async (file) => {
        await wait(350);
        setFiles((all) => all.filter((item) => item.file !== file));
      }}
      onAcceptAll={() => wait(450)}
      onDiscardAll={() => wait(450)}
    />
  );
}

const sampleRuns: RunRecord[] = [
  {
    id: "run-1",
    title: "Launch the pricing page",
    agent: "Lead",
    brand: "claude",
    apps: ["github", "figma", "linear", "slack"],
    status: "waiting",
    started: "2 min ago",
    durationMs: 18_400,
    cost: 0.125,
    tasks: [
      { id: "1", title: "Compare three competitors", status: "success" },
      { id: "2", title: "Draft the copy", status: "running", note: "Second revision" },
      { id: "3", title: "Publish the page", status: "waiting", note: "Needs your approval" },
    ],
    agents,
    spans,
    context: { limit: 200_000, parts: contextParts },
  },
  {
    id: "run-2",
    title: "Audit invoice webhook retries",
    agent: "Researcher",
    brand: "codex",
    apps: ["stripe", "github", "gmail"],
    status: "error",
    started: "18 min ago",
    durationMs: 9_600,
    cost: 0.041,
    tasks: [
      { id: "1", title: "Inspect failed payloads", status: "success" },
      { id: "2", title: "Replay staging event", status: "error", note: "Staging returned 503." },
    ],
    agents: [{ id: "research", name: "Researcher", task: "Replay webhook payload", status: "error", durationMs: 9_600, cost: 0.041 }],
    spans: [{ id: "research", name: "Researcher", kind: "agent", start: 0, end: 9_600, error: true }],
  },
  {
    id: "run-3",
    title: "Summarize weekly support themes",
    agent: "Writer",
    brand: "gemini",
    apps: ["gmail", "notion", "slack"],
    status: "success",
    started: "1 h ago",
    durationMs: 12_100,
    cost: 0.052,
    tasks: [
      { id: "1", title: "Cluster 142 tickets", status: "success" },
      { id: "2", title: "Write executive brief", status: "success" },
    ],
    agents: [{ id: "writer", name: "Writer", task: "Write executive brief", status: "success", durationMs: 12_100, cost: 0.052 }],
    spans: [{ id: "writer", name: "Writer", kind: "agent", start: 0, end: 12_100 }],
  },
];

function RunsScreenDemo() {
  const [runs, setRuns] = useState(sampleRuns);
  return (
    <Desktop height={820}>
      <RunsScreen
        runs={runs}
        onStopRun={(id) => setRuns((all) => all.map((r) => (r.id === id ? { ...r, status: "skipped" } : r)))}
        onRetryRun={(id) => setRuns((all) => all.map((r) => (r.id === id ? { ...r, status: "running" } : r)))}
        renderExtra={(run) => (
          <TokenFlow
            input={18_400}
            cached={42_000}
            reasoning={3_200}
            output={1_650}
            tokensPerSec={94}
            ttftMs={310}
            cost={run.cost}
            streaming={run.status === "running"}
          />
        )}
      />
    </Desktop>
  );
}

const initialHistory: ApprovalHistoryItem[] = [
  { id: "h1", agent: "Support", app: "stripe", action: "Refund $42.00 to order #10481", decision: "approved", reviewer: "Ana", time: "14 min ago" },
  { id: "h2", agent: "Cleaner", app: "github", action: "Purge expired preview environments", decision: "denied", reviewer: "Marco", time: "1 h ago" },
  { id: "h3", agent: "Writer", app: "slack", action: "Post May changelog to #announcements", decision: "approved", reviewer: "Ana", time: "3 h ago" },
];

const initialRules: GuardrailRule[] = [
  { id: "r1", app: "github", label: "Approve production deploys", description: "Pause before any agent ships to live traffic.", enabled: true },
  { id: "r2", app: "stripe", label: "Approve refunds over $50", description: "Smaller refunds run automatically with an audit log.", enabled: true },
  { id: "r3", app: "gmail", label: "Approve external emails", description: "Ask before sending messages outside the team.", enabled: false },
  { id: "r4", app: "google-drive", label: "Approve shared folder exports", description: "Require sign-off when sharing docs externally.", enabled: true },
];

function ApprovalsScreenDemo() {
  const shell = useAcme("today");
  const [requests, setRequests] = useState([
    { id: "a1", agent: "Publisher", waiting: "3 min", title: "Publish /pricing update?", description: "Visitors see the new tier table immediately.", details: [{ label: "Repo", value: "acme/web (GitHub)" }, { label: "Route", value: "/pricing" }], approveLabel: "Publish" },
    { id: "a2", agent: "Billing", waiting: "7 min", title: "Send 214 May invoices?", description: "Invoices are dispatched through Stripe and Gmail.", details: [{ label: "Total", value: "$18,460.00" }], approveLabel: "Send invoices" },
    { id: "a3", agent: "Cleaner", waiting: "9 min", title: "Delete 3 archived snapshots?", description: "Snapshots cannot be recovered after deletion.", approveLabel: "Delete snapshots", denyLabel: "Keep them", destructive: true },
  ]);
  const [history, setHistory] = useState(initialHistory);
  const [rules, setRules] = useState(initialRules);

  async function decide(id: string, decision: "approved" | "denied") {
    await wait(350);
    const req = requests.find((r) => r.id === id);
    setRequests((all) => all.filter((r) => r.id !== id));
    if (req) setHistory((prev) => [{ id: `h-${Date.now()}`, agent: req.agent, app: req.id === "a1" ? "github" : req.id === "a2" ? "stripe" : "google-drive", action: req.title, decision, reviewer: "Ana", time: "Just now" }, ...prev]);
  }

  return (
    <Desktop height={850}>
      <AppShell
        {...shell}
        title="Safety & sign-offs"
        panel={
          <div style={{ display: "grid", gap: 14, padding: 16 }}>
            <TokenFlow label="Guardrail checks" input={6_200} cached={19_400} reasoning={1_850} output={640} tokensPerSec={112} ttftMs={210} cost={0.0114} />
            <CheckpointsDemo />
          </div>
        }
        panelLabel="Safety telemetry"
      >
        <div style={{ padding: 16 }}>
          <ApprovalsScreen
            title="Action queue"
            requests={requests}
            history={history}
            rules={rules}
            onApprove={(id) => decide(id, "approved")}
            onDeny={(id) => decide(id, "denied")}
            onToggleRule={async (id, enabled) => {
              await wait(250);
              setRules((all) => all.map((r) => (r.id === id ? { ...r, enabled } : r)));
            }}
          />
        </div>
      </AppShell>
    </Desktop>
  );
}

const STREAM_SAMPLE = [
  "Checked 4 checkout files ",
  "and found tax being added twice ",
  "when a cart holds more than one item. ",
  "Prepared a 2-line fix ",
  "with 6 regression tests ready for review.",
];

function TokenStreamDemo() {
  const [step, setStep] = useState(STREAM_SAMPLE.length);
  useEffect(() => {
    if (step >= STREAM_SAMPLE.length) return;
    const timer = setTimeout(() => setStep((s) => s + 1), 420);
    return () => clearTimeout(timer);
  }, [step]);
  const text = STREAM_SAMPLE.slice(0, step).join("");
  const streaming = step < STREAM_SAMPLE.length;
  return (
    <div className="panel">
      <p style={{ margin: "0 0 12px", minHeight: 60 }}>
        <TokenStream text={text} streaming={streaming} />
      </p>
      <Button size="sm" variant="secondary" onClick={() => setStep(1)}>
        Stream again
      </Button>
    </div>
  );
}

function StaggerDemo() {
  const [run, setRun] = useState(0);
  const rows = [
    ["Read repository layout", "Done"],
    ["Verify keyboard focus order", "Done"],
    ["Run contrast & reduced-motion checks", "Running"],
  ];
  return (
    <div className="stack" style={{ width: "100%" }}>
      <StaggerList key={run} gap={8}>
        {rows.map(([label, state]) => (
          <div key={label} className="panel" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "10px 14px" }}>
            <span>{label}</span>
            <Badge tone={state === "Done" ? "success" : "info"}>{state}</Badge>
          </div>
        ))}
      </StaggerList>
      <div>
        <Button size="sm" variant="secondary" onClick={() => setRun((r) => r + 1)}>
          Replay entrance
        </Button>
      </div>
    </div>
  );
}

export const suite: Examples = {
  "checkpoint-tree": [
    ["Branch, inspect and rewind", <CheckpointsDemo />],
    ["Empty", <CheckpointTree checkpoints={[]} />],
  ],
  "agent-consensus": [
    ["Compare and pick", <AgentConsensus question="How should BoraUI ship components?" agreement="majority" summary="Two agents agree on zero-dependency native primitives; Designer highlights tactile wind motion." proposals={proposals} onChoose={() => wait(450)} onSynthesize={() => wait(450)} />],
    ["Split decision", <AgentConsensus question="Deploy pricing copy now or wait for A/B test?" agreement="split" proposals={proposals.slice(0, 2).map((p) => ({ ...p, aligned: false }))} onChoose={() => wait(450)} />],
  ],
  "token-flow": [
    ["Live stream conduit", <LiveTokenFlowDemo />],
    ["Completed turn", <TokenFlow input={8_400} cached={24_100} reasoning={2_900} output={980} tokensPerSec={104} ttftMs={280} cost={0.0195} />],
  ],
  "model-picker": [
    ["Official AI brands", <ModelPickerDemo />],
    ["Disabled", <ModelPicker models={catalogModels} value="codex" onChange={() => {}} disabled />],
  ],
  "agent-crew": [
    ["Live crew roster", <CrewDemo />],
    ["Empty crew", <AgentCrew members={[]} />],
  ],
  "change-summary": [
    ["Review multi-file patch", <ChangeSummaryDemo />],
    ["No changes", <ChangeSummary files={[]} />],
  ],
  "runs-screen": [
    ["Workbench with inspector", <RunsScreenDemo />],
  ],
  "approvals-screen": [
    ["Queue, history and guardrails", <ApprovalsScreenDemo />],
  ],
  "token-stream": [
    ["Progressive chunk settle", <TokenStreamDemo />],
  ],
  "stagger-list": [
    ["Calm capped cascade", <StaggerDemo />],
  ],
  "illustration-checkpoint": [
    ["Hover to play again", <IllustrationCheckpoint />],
  ],
  "illustration-consensus": [
    ["Hover to play again", <IllustrationConsensus />],
  ],
};
