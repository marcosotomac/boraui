# Run Replay

A finished run you can play again, moment by moment.

- **Use it when:** Understanding how an agent got to a result, or where it went wrong.
- **Not when:** The question is where the time went. Use Trace Waterfall.

```bash
npx shadcn@latest add marcosotomac/boraui/run-replay
```

```tsx
import { RunReplay } from "@/components/boraui/run-replay";

<RunReplay
  durationMs={18_400}
  events={[
    { id: "1", at: 0, agent: "Lead", title: "Planned the work" },
    { id: "2", at: 5400, agent: "Researcher", title: "Couldn’t open the page", status: "error" },
  ]}
  onEvent={(event) => showStateAt(event.id)}
/>
```

## Props

- `events: ReplayEvent[]` In order of time.
- `durationMs: number` Length of the run in milliseconds.
- `onEvent?: (event: ReplayEvent) => void` Called when the replay reaches another event, to move the rest of the screen with it.
- `label?: string`

## Types

```ts
export type ReplayEvent = {
  id: string;
  /** Milliseconds since the run began. */
  at: number;
  /** The agent that did it. */
  agent: string;
  title: string;
  detail?: string;
  /** Use error or waiting for the moments worth finding again. */
  status?: Status;
};

// from "@/components/boraui/status-icon"
export type Status = "queued" | "running" | "waiting" | "success" | "error" | "skipped";
```

## Good to know

- On the timeline, arrow keys jump from event to event.
