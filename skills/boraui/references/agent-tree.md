# Agent Tree

Who started whom: agents and their helpers, with status, time and cost.

- **Use it when:** An agent delegates to other agents.
- **Not when:** There is one agent. Use Task Plan.

```bash
npx shadcn@latest add marcosotomac/boraui/agent-tree
```

```tsx
import { AgentTree } from "@/components/boraui/agent-tree";

<AgentTree
  agents={[{
    id: "lead", name: "Lead", task: "Launch the page", status: "running", cost: 0.12,
    children: [{ id: "copy", name: "Writer", status: "success", durationMs: 8200, cost: 0.04 }],
  }]}
  selectedId={selected}
  onSelect={(agent) => setSelected(agent.id)}
/>
```

## Props

- `agents: AgentNode[]`
- `label?: string` Accessible name of the tree.
- `selectedId?: string`
- `onSelect?: (agent: AgentNode) => void`
- `currency?: string`

## Types

```ts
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

// from "@/components/boraui/status-icon"
export type Status = "queued" | "running" | "waiting" | "success" | "error" | "skipped";
```

## Good to know

- Each cost includes everything below it, so pass only the agent's own cost.
- Arrow keys move, open and close. Enter selects.
