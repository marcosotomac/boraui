# Sparkline

A line the size of a word. It says where something is going and gets out of the way.

- **Use it when:** A number needs its recent past next to it: in a card, a table or a sentence.
- **Not when:** People need the exact values. Use Line Chart.

```bash
npx shadcn@latest add marcosotomac/boraui/sparkline
```

```tsx
import { Sparkline } from "@/components/boraui/sparkline";

<Sparkline label="Revenue" values={last30} tone="up" readable />
```

## Props

- `label: string` What it measures. Screen readers hear it with the first and last value.
- `values: number[]` Oldest first. Add one and the line makes room for it.
- `tone?: "plain" | "up" | "down"` "up" and "down" are for changes that are good or bad news.
- `readable?: boolean` Lets people read each value with the pointer or the arrow keys.
- `format?: (value: number) => string`
- `height?: number` Height in pixels. The width is the one of its container.

## Good to know

- Without readable it is a picture with a description, so a table full of them stays easy to tab through.
