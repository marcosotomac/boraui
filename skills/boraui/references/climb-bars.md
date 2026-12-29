# Climb Bars

The hill behind you, in slices. Run a finger over it and the slices rise to meet you, like grass.

- **Use it when:** A height, a depth or a sum that grows along the way.
- **Not when:** It can go below zero. Use Bar Chart.

```bash
npx shadcn@latest add marcosotomac/boraui/climb-bars
```

```tsx
import { ClimbBars } from "@/components/boraui/climb-bars";

<ClimbBars heights={lastHalfHour} times={["−30 min", "−15", "Now"]} />
```

## Props

- `heights: number[]` The height at each moment, the oldest first.
- `unit?: string`
- `label?: string`
- `times?: string[]` Words under the bars, spread from start to end.
- `color?: string`
- `bare?: boolean`

## Good to know

- The white one is where you are.
