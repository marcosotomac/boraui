# Bump Chart

Who overtakes whom. Point at a line to follow it through the others, and press to keep it.

- **Use it when:** The order matters, not the distance: rankings, leagues, priorities.
- **Not when:** The distance matters. Use Line Chart.

```bash
npx shadcn@latest add marcosotomac/boraui/bump-chart
```

```tsx
import { BumpChart } from "@/components/boraui/bump-chart";

<BumpChart
  label="What the team opens first"
  moments={["Apr", "May", "Jun"]}
  series={[{ name: "Slack", ranks: [2, 1, 1], mark: <AppLogo app="slack" label={null} /> }]}
/>
```

## Props

- `label: string` What the ranking is: "Most used assistants".
- `moments: string[]` The moments, oldest first.
- `series: { name: string; ranks: number[]; mark?: ReactNode }[]` Two to six lines. Ranks start at 1, one for each moment.
- `row?: number` Row height in pixels.

## Good to know

- Give every line one rank for each moment, without ties.
