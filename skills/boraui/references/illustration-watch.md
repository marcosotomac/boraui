# Watch Scene

A list that keeps an eye on what has to be there. Turn it on and it goes down the rows, one by one.

- **Use it when:** Explaining alerts, checks or missing requirements.
- **Not when:** It is a real checklist somebody works on.

```bash
npx shadcn@latest add marcosotomac/boraui/illustration-watch
```

```tsx
import { IllustrationWatch } from "@/components/boraui/illustration-watch";

<IllustrationWatch
  title="Watch this shipment"
  items={[{ name: "Packing list" }, { name: "Insurance", missing: true }]}
/>
```

## Props

- `title: string`
- `items: WatchItem[]`
- `ask?: string` What the button beside a missing one says, before and after.
- `asked?: string`
- `defaultOn?: boolean`
- `onAsk?: (item: WatchItem) => void`

## Types

```ts
export type WatchItem = { name: string; /** Not there yet. */ missing?: boolean };
```

## Good to know

- The eye closes when the watch is off, and nothing can be asked for until it opens.
