# Kite Progress

Progress as a kite on a string. Every step forward lifts it, and a stall lets it sink.

- **Use it when:** Something long is running and people want to feel its pace.
- **Not when:** You don’t know how much is left. Use Shimmer Text.

```bash
npx shadcn@latest add marcosotomac/boraui/kite-progress
```

```tsx
import { KiteProgress } from "@/components/boraui/kite-progress";

<KiteProgress label="Bringing in 2,400 contacts" value={percent} detail="1,132 so far" />
```

## Props

- `label: string` What is moving: "Importing 2,400 contacts".
- `value: number` From 0 to 100.
- `status?: "running" | "paused" | "done" | "error"` The kite climbs while it runs, rests when paused, and falls on an error.
- `detail?: ReactNode` Under the string: what is left, or what went wrong.
- `hue?: AgentHue`

## Types

```ts
// from "@/components/boraui/agent-mark"
export type AgentHue = "blue" | "violet" | "teal" | "pink" | "green" | "ink";
```

## Good to know

- It rests when paused, falls on an error and flies high when done.
- Use one at a time. A list of kites is hard to read.
