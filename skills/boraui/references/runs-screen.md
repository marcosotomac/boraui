# Runs Screen

Master-detail workbench for searching, filtering and inspecting live and past agent runs.

- **Use it when:** People supervise many runs across agents and inspect traces, plans and context.
- **Not when:** You are only showing one run inside another page. Use Agent Run.

```bash
npx shadcn@latest add marcosotomac/boraui/runs-screen
```

```tsx
import { RunsScreen } from "@/components/boraui/runs-screen";

<div style={{ height: "100dvh" }}>
  <RunsScreen
    runs={runs}
    onStopRun={stopRun}
    onRetryRun={retryRun}
  />
</div>
```

## Props

- `title?: string` Workspace or page label.
- `runs: RunRecord[]` Runs ordered newest first.
- `runId?: string` Currently inspected run id.
- `onRunChange?: (id: string) => void`
- `onNewRun?: () => void` Called to start a new run.
- `onStopRun?: (id: string) => void` Called to stop an active run.
- `onRetryRun?: (id: string) => void` Called to retry a failed run.
- `renderExtra?: (run: RunRecord) => ReactNode` Extra panels shown below the selected run, such as checkpoints or token flow.
- `currency?: string` ISO currency code. Defaults to USD.

## Types

```ts
export type RunRecord = Pick<AgentRunProps, "title" | "status" | "details" | "tasks" | "agents" | "spans" | "context"> & {
  id: string;
  /** Lead agent name. */
  agent: string;
  /** Official AI brand logo for the model running this job. */
  brand?: AiBrand;
  /** Connected apps touched during this run. */
  apps?: AppName[];
  /** Relative timestamp, like "4 min ago". */
  started: string;
  /** Elapsed time in milliseconds. */
  durationMs?: number;
  /** Total cost of the run. */
  cost?: number;
};

// from "@/components/boraui/agent-run"
export type AgentRunProps = {
  /** What the run was asked to do. */
  title: string;
  status: Status;
  /** Short facts under the title: who started it, when, total cost. */
  details?: ReactNode;
  tasks: TaskPlanProps["tasks"];
  agents: AgentNode[];
  /** Span ids that match an agent id are selected together with it. */
  spans: TraceSpan[];
  context?: { parts: { label: string; tokens: number }[]; limit: number };
  /** Shown while the run is active. */
  onStop?: () => void;
  /** Shown when the run failed. */
  onRetry?: () => void;
  className?: string;
};

// from "@/components/boraui/status-icon"
export type Status = "queued" | "running" | "waiting" | "success" | "error" | "skipped";

// from "@/components/boraui/task-plan"
export type TaskPlanProps = {
  title?: string;
  /** Keep each id stable while the plan changes. */
  tasks: { id: string; title: string; status: Status; note?: ReactNode }[];
  className?: string;
};

// from "@/components/boraui/agent-tree"
export type AgentNode = {
  id: string;
  name: string;
  /** What this agent was asked to do. */
  task?: string;
  status: Status;
  durationMs?: number;
  /** This agent's own cost, without its children. */
  cost?: number;
  children?: AgentNode[];
};

// from "@/components/boraui/trace-waterfall"
export type TraceSpan = {
  id: string;
  parentId?: string;
  name: string;
  kind: "agent" | "model" | "tool";
  /** Epoch ms, or ms from any shared origin when every span has ended. */
  start: number;
  /** Leave it out while the span runs. */
  end?: number;
  error?: boolean;
};

// from "@/components/boraui/ai-logo"
export type AiBrand = "claude" | "claude-code" | "openai" | "codex" | "gemini" | "antigravity" | "kimi" | "deepseek" | "qwen" | "grok" | "mistral" | "meta" | "perplexity" | "zai" | "minimax" | "cursor" | "copilot" | "ollama";

// from "@/components/boraui/app-logo"
export type AppName = "facebook" | "odoo" | "sap" | "instagram" | "tiktok" | "youtube" | "x" | "linkedin" | "gmail" | "outlook" | "google-calendar" | "google-drive" | "google-sheets" | "slack" | "teams" | "excel" | "onedrive" | "notion" | "github" | "linear" | "figma" | "stripe" | "salesforce" | "shopify" | "asana" | "zoom" | "dropbox" | "discord" | "whatsapp" | "trello";
```

## Good to know

- Collapses the run rail into a native modal drawer on narrow screens.
- Pass renderExtra to attach checkpoints or token flow below the selected run.
