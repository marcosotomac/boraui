# Funnel Chart

Where people leave. The curve between two stages is the loss, so the steep ones are where to look.

- **Use it when:** People go through steps in order: buying, signing up, hiring.
- **Not when:** People come and go between steps. Use Sankey Chart.

```bash
npx shadcn@latest add marcosotomac/boraui/funnel-chart
```

```tsx
import { FunnelChart } from "@/components/boraui/funnel-chart";

<FunnelChart
  label="From first visit to first payment"
  stages={[{ name: "Visited", value: 24000 }, { name: "Signed up", value: 15600 }, { name: "Paid", value: 4320 }]}
/>
```

## Props

- `label: string` What people go through: "From first visit to first payment".
- `stages: { name: string; value: number }[]` Three to six stages, from the widest to the narrowest.
- `direction?: "down" | "across"`
- `format?: (value: number) => string`
- `height?: number` Plot height in pixels.

## Good to know

- Each stage is also compared with the one before it.
