# Dot Histogram

A pile with one dot for everything that happened. Drag across it to keep a part, and split it to see when.

- **Use it when:** How something is spread, and each case counts: daily moves, answer times, ages.
- **Not when:** There are more than about 8,000. Group them and use Bar Chart.

```bash
npx shadcn@latest add marcosotomac/boraui/dot-histogram
```

```tsx
import { DotHistogram } from "@/components/boraui/dot-histogram";

<DotHistogram
  label="Every day of an index"
  points={days.map((day) => ({ value: day.change, group: day.year }))}
  step={0.2}
  groupName="year"
  format={(value) => value + "%"}
/>
```

## Props

- `label: string` What each dot is: "Every day of the index".
- `points: { value: number; group: string }[]` One for each dot. The group is what they are split by, such as the year. Works well up to about 8,000.
- `step: number` Size of each column, in the unit of the values.
- `groupName?: string` What the split is called: "year".
- `unit?: [one: string, many: string]` What one is called and what many are called: ["day", "days"].
- `format?: (value: number) => string`
- `height?: number` Plot height in pixels.

## Good to know

- Dots are drawn on a canvas, so thousands of them move at once.
- Keep the points outside the component or memoize them: a new list falls again.
