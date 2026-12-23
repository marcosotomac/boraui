# Agent Mark

Twelve hand-drawn wind creatures that give each agent a face and a mood.

- **Use it when:** Several agents appear and people should tell them apart at a glance.
- **Not when:** It stands for a person. Use their photo or initials.

```bash
npx shadcn@latest add marcosotomac/boraui/agent-mark
```

```tsx
import { AgentMark } from "@/components/boraui/agent-mark";

<AgentMark name="Researcher" status="running" />
```

## Props

- `name: string` The same name always gets the same character.
- `status?: Status` Changes its expression: it looks around while running and closes its eyes while queued.
- `size?: number` Side in pixels.
- `character?: AgentCharacter` Choose the character yourself instead of letting the name decide.
- `hue?: AgentHue` Choose the color yourself instead of letting the name decide.
- `follow?: boolean` The eyes follow the pointer. For large, friendly moments, not for lists.
- `look?: [x: number, y: number]` Where it looks, from -1 to 1: [right, down]. Wins over follow.
- `label?: string | null` Defaults to the name. Pass null when the name is written beside it.

## Types

```ts
// from "@/components/boraui/status-icon"
export type Status = "queued" | "running" | "waiting" | "success" | "error" | "skipped";

export type AgentCharacter = "sail" | "puff" | "drop" | "crest" | "kite" | "pebble" | "peaks" | "clover" | "dome" | "reed" | "sprout" | "curl";

export type AgentHue = "blue" | "violet" | "teal" | "pink" | "green" | "ink";
```

## Good to know

- A name always gets the same character and color, on every screen. Pass character and hue to choose them yourself.
- It looks around while running, looks up at you while waiting and sleeps while queued. Keep the state in words nearby.
