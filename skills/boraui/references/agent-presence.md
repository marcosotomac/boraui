# Agent Presence

Who is working right now, with whoever needs you first.

- **Use it when:** The header or sidebar of an app where agents work in the background.
- **Not when:** People need the detail of each agent. Use Agent Tree.

```bash
npx shadcn@latest add marcosotomac/boraui/agent-presence
```

```tsx
import { AgentPresence } from "@/components/boraui/agent-presence";

<AgentPresence
  agents={[
    { name: "Writer", status: "running", activity: "Drafting the copy" },
    { name: "Publisher", status: "waiting", activity: "Wants to publish the page" },
  ]}
  onClick={openAgents}
/>
```

## Props

- `agents: PresentAgent[]`
- `max?: number` Most marks shown. The rest become a number.
- `onClick?: () => void` Makes it a button, to open the list of agents for example.

## Types

```ts
export type PresentAgent = {
  name: string;
  character?: AgentCharacter;
  hue?: AgentHue;
  status: Status;
  /** What it is doing, as a short phrase: "Drafting the copy". */
  activity?: string;
};

// from "@/components/boraui/agent-mark"
export type AgentCharacter = "sail" | "puff" | "drop" | "crest" | "kite" | "pebble" | "peaks" | "clover" | "dome" | "reed" | "sprout" | "curl";

// from "@/components/boraui/agent-mark"
export type AgentHue = "blue" | "violet" | "teal" | "pink" | "green" | "ink";

// from "@/components/boraui/status-icon"
export type Status = "queued" | "running" | "waiting" | "success" | "error" | "skipped";
```

## Good to know

- Agent names must be unique in the list.
