# Agent Run

One run in full: plan, agents, timeline and context.

- **Use it when:** People follow or debug the work of several agents.
- **Not when:** They only need the result. Show the result.

```bash
npx shadcn@latest add marcosotomac/boraui/agent-run
```

```tsx
import { AgentRun } from "@/components/boraui/agent-run";

<AgentRun
  title="Launch the pricing page"
  status="running"
  tasks={tasks}
  agents={agents}
  spans={spans}
  context={{ limit: 200_000, parts }}
  onStop={stop}
/>
```

## Props

- `title: string` What the run was asked to do.
- `status: Status`
- `details?: ReactNode` Short facts under the title: who started it, when, total cost.
- `tasks: TaskPlanProps["tasks"]`
- `agents: AgentNode[]`
- `spans: TraceSpan[]` Span ids that match an agent id are selected together with it.
- `context?: { parts: { label: string; tokens: number }[]; limit: number }`
- `onStop?: () => void` Shown while the run is active.
- `onRetry?: () => void` Shown when the run failed.

## Types

```ts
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
```

## Good to know

- Use the same id for an agent and its span to select them together.
