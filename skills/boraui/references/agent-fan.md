# Agent Fan

Pick a specialist from a hand of character cards.

- **Use it when:** Several agents can take the same request.
- **Not when:** You have a large team. Use Agent Tree.

```bash
npx shadcn@latest add marcosotomac/boraui/agent-fan
```

```tsx
import { AgentFan } from "@/components/boraui/agent-fan";

<AgentFan agents={team} value={agentId} onChange={setAgentId} />
```

## Props

- `agents: FanAgent[]` Three to five specialists.
- `value: string`
- `onChange: (id: string) => void`
- `label?: string`

## Types

```ts
export type FanAgent = { id: string; name: string; specialty: string; hue?: AgentHue; character?: AgentCharacter };

// from "@/components/boraui/agent-mark"
export type AgentHue = "blue" | "violet" | "teal" | "pink" | "green" | "ink";

// from "@/components/boraui/agent-mark"
export type AgentCharacter = "sail" | "puff" | "drop" | "crest" | "kite" | "pebble" | "peaks" | "clover" | "dome" | "reed" | "sprout" | "curl";
```

## Good to know

- Each agent needs an id, name and specialty. Optional character and hue come from Agent Mark.
