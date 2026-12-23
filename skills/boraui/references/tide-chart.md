# Tide Chart

A line against its past. Drag over the part you don’t understand and ask about it.

- **Use it when:** Something changes over time, and people wonder why.
- **Not when:** You compare separate things. Use Bar Chart.

```bash
npx shadcn@latest add marcosotomac/boraui/tide-chart
```

```tsx
import { TideChart } from "@/components/boraui/tide-chart";

<TideChart
  label="Weekly revenue"
  data={weeks}
  names={{ now: "This year", before: "Last year" }}
  format={(value) => "$" + Math.round(value / 1000) + "K"}
  onAsk={({ from, to }) => ask(weeks[from].label, weeks[to].label)}
/>
```

## Props

- `label: string` What it measures: "Weekly revenue".
- `data: TidePoint[]`
- `names?: { now: string; before: string }` Names of the two lines: "This year", "Last year".
- `note?: { at: number; text: string }` Something worth saying about one point.
- `onAsk?: (stretch: { from: number; to: number }) => void` People choose a stretch of the chart and ask about it. Receives the first and last index.
- `format?: (value: number) => string` Formats values in the axis and the tooltip.
- `height?: number` Plot height in pixels.

## Types

```ts
export type TidePoint = {
  label: string;
  value: number;
  /** The same moment before: last year, last month. */
  before?: number;
  /** For points that haven't happened: the likely range around the value. */
  range?: [low: number, high: number];
};
```

## Good to know

- Arrow keys read each point, and Shift with the arrows chooses a stretch.
- Points with a range are drawn as a forecast with its likely limits.
- Screen readers get a table with every value.
