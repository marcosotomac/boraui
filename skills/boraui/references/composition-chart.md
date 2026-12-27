# Composition Chart

How the parts of a whole change over time. Leave one out and the rest take its place.

- **Use it when:** The mix matters more than the total: sources, plans, devices.
- **Not when:** The total matters. Use stacked bars in Bar Chart.

```bash
npx shadcn@latest add marcosotomac/boraui/composition-chart
```

```tsx
import { CompositionChart } from "@/components/boraui/composition-chart";

<CompositionChart
  label="Where visits come from"
  series={["Search", "Direct", "Social"]}
  data={days.map((day) => ({ label: day.name, values: day.visits }))}
/>
```

## Props

- `label: string` What it measures: "Where visits come from".
- `series: string[]` Two to six parts, in the order of the values.
- `data: { label: string; values: number[] }[]`
- `shape?: "bars" | "areas"` Bars for separate days, areas for something that flows.
- `height?: number` Plot height in pixels.

## Good to know

- Values can be amounts. It works out the shares.
- The last part can’t be left out.
