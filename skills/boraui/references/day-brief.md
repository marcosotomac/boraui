# Day Brief

What the agents did, told as a landscape whose light follows the hour.

- **Use it when:** Someone comes back and wants to know what happened.
- **Not when:** They need to search or filter. Use Runs Screen.

```bash
npx shadcn@latest add marcosotomac/boraui/day-brief
```

```tsx
import { DayBrief } from "@/components/boraui/day-brief";

<DayBrief
  title="While you were away"
  events={[
    { id: "1", time: "23:40", agent: "Support", title: "Closed 14 tickets" },
    { id: "2", time: "07:15", agent: "Publisher", title: "Wants to publish", status: "waiting", action: { label: "Review", onClick: review } },
  ]}
/>
```

## Props

- `title: string` "While you were away".
- `events: BriefEvent[]` In order of time. They may cross midnight. Three to eight work best.

## Types

```ts
export type BriefEvent = {
  id: string;
  /** 24-hour clock: "03:12". */
  time: string;
  agent: string;
  title: string;
  detail?: string;
  /** Use waiting for what needs the reader, and error for what failed. */
  status?: Status;
  /** The logo of the app where it happened, 18 pixels wide. */
  logo?: ReactNode;
  /** One thing to do about it. */
  action?: { label: string; onClick: () => void };
};

// from "@/components/boraui/status-icon"
export type Status = "queued" | "running" | "waiting" | "success" | "error" | "skipped";
```

## Good to know

- Pass times in the reader's own time zone, on a 24-hour clock. They may cross midnight.
- Show only what matters: eight events at most.
