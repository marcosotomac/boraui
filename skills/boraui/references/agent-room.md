# Agent Room

The team as one liquid. Work stretches out of an agent and melts into the next, and whoever needs you swells up in front.

- **Use it when:** People should feel that several agents are working together for them.
- **Not when:** They need numbers or the full history. Use Agent Run.

```bash
npx shadcn@latest add marcosotomac/boraui/agent-room
```

```tsx
import { AgentRoom } from "@/components/boraui/agent-room";

<AgentRoom
  agents={[
    { id: "lead", name: "Lead", status: "success" },
    { id: "writer", name: "Writer", status: "running", activity: "Drafting the copy" },
  ]}
  pass={{ id: "handoff-1", from: "lead", to: "writer", label: "Brief" }}
/>
```

## Props

- `agents: RoomAgent[]` The first one leads. Up to seven fit comfortably.
- `pass?: { id: string; from: string; to: string; label: string }` The latest piece of work that changed hands. A new id sends it across once.
- `onSelect?: (agent: RoomAgent) => void` Called with the agent someone picks.
- `label?: string` Accessible name of the room.

## Types

```ts
export type RoomAgent = {
  id: string;
  name: string;
  status: Status;
  /** What it is doing, as a short phrase: "Drafting the copy". */
  activity?: string;
};

// from "@/components/boraui/status-icon"
export type Status = "queued" | "running" | "waiting" | "success" | "error" | "skipped";
```

## Good to know

- Give each pass a new id: that is what makes it fly.
- An agent with status waiting always takes the front, and it is announced.
