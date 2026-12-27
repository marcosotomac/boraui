# Line Chart

Lines and areas that flow into their next shape when the data changes, with a crosshair that glides from point to point.

- **Use it when:** Up to six measures change over time.
- **Not when:** People want to ask about a stretch. Use Tide Chart.

```bash
npx shadcn@latest add marcosotomac/boraui/line-chart
```

```tsx
import { LineChart } from "@/components/boraui/line-chart";

<LineChart
  label="Revenue per month"
  series={["This year", "Year before"]}
  data={months.map((month) => ({ label: month.name, values: [month.now, month.before] }))}
  area
/>
```

## Props

- `label: string` What it measures: "Monthly revenue".
- `series: string[]` The name of each line, in the order of the values. Up to six.
- `data: { label: string; values: number[] }[]`
- `area?: boolean` Fills the space under the lines.
- `format?: (value: number) => string` Formats values in the axis and the note.
- `height?: number` Plot height in pixels.

## Good to know

- Change the data and the lines travel to it, axis included.
- Up to six series. Group the rest.
