# Agent Icon

A set of original glyphs for orchestration, memory and inference.

- **Use it when:** An agent action needs a recognizable mark.
- **Not when:** A status needs a live indicator. Use Status Icon.

```bash
npx shadcn@latest add marcosotomac/boraui/agent-icon
```

```tsx
import { AgentIcon } from "@/components/boraui/agent-icon";

<AgentIcon name="handoff" label="Transfer to another agent" />
```

## Props

- `name: AgentIconName` The operation represented by the icon.
- `size?: number` Width and height in pixels. Defaults to 20.
- `label?: string` Leave out for decorative icons or next to visible text.

## Types

```ts
export type AgentIconName = "agent" | "delegate" | "handoff" | "parallel" | "merge" | "plan" | "tool" | "trace" | "checkpoint" | "approve" | "guard" | "sandbox" | "memory" | "source" | "ingest" | "retrieve" | "embed" | "context" | "prompt" | "reason" | "stream" | "tokens" | "replay" | "interrupt";
```

## Good to know

- Icons inherit text color. Leave label out when text already names the action.
- Use agentIconNames to build a picker.
