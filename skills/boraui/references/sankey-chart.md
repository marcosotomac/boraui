# Sankey Chart

Where an amount comes from and where it goes. Point at a place and only its currents stay lit.

- **Use it when:** Something splits and joins on its way: money, energy, visits.
- **Not when:** It only gets smaller. Use Funnel Chart.

```bash
npx shadcn@latest add marcosotomac/boraui/sankey-chart
```

```tsx
import { SankeyChart } from "@/components/boraui/sankey-chart";

<SankeyChart
  label="From sales to profit"
  nodes={[{ id: "plans", name: "Plans", color: 1 }, { id: "revenue", name: "Revenue" }]}
  links={[{ from: "plans", to: "revenue", value: 70 }]}
/>
```

## Props

- `label: string` What moves: "From sales to profit".
- `nodes: { id: string; name: string; color?: 1 | 2 | 3 | 4 | 5 | 6 }[]` Color goes from 1 to 6. Leave it out for the totals in the middle.
- `links: { from: string; to: string; value: number }[]` Always forward, never in a circle.
- `format?: (value: number) => string`
- `height?: number` Plot height in pixels.

## Good to know

- Places find their own column. Links can’t go in a circle.
