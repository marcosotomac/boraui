# Trace Waterfall

Where the time of a run went, step by step on one timeline.

- **Use it when:** Finding out why a run is slow or where it failed.
- **Not when:** People only need to know what happened. Use Task Plan.

```bash
npx shadcn@latest add marcosotomac/boraui/trace-waterfall
```

```tsx
import { TraceWaterfall } from "@/components/boraui/trace-waterfall";

<TraceWaterfall
  spans={[
    { id: "a", name: "Run", kind: "agent", start: 0, end: 4200 },
    { id: "b", parentId: "a", name: "Plan", kind: "model", start: 0, end: 1300 },
    { id: "c", parentId: "a", name: "Search", kind: "tool", start: 1300, end: 4200 },
  ]}
/>
```

## Props

- `spans: TraceSpan[]` In any order. Children go under their parent.
- `label?: string` Accessible name of the table.
- `selectedId?: string`
- `onSelect?: (span: TraceSpan) => void`

## Types

```ts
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

- Spans without an end grow live, and then start must be epoch milliseconds.
