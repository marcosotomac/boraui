# Reading Rail

The contents of a long text as lines in the margin. Each one is as long as its part and fills as you read.

- **Use it when:** A page has four parts or more.
- **Not when:** Everything fits in one screen.

```bash
npx shadcn@latest add marcosotomac/boraui/reading-rail
```

```tsx
import { ReadingRail } from "@/components/boraui/reading-rail";

<ReadingRail sections={[{ id: "why", label: "Why we moved" }, { id: "cost", label: "What it cost" }]} />
```

## Props

- `sections: { id: string; label: string }[]` The id of each heading in the page, in order.
- `within?: RefObject<HTMLElement | null>` The element that scrolls, when it isn't the window.
- `label?: string`

## Good to know

- Give each heading the id of its section.
- Names appear with the pointer or the keyboard. On touch screens they are always there.
- Pass within when something other than the window scrolls.
