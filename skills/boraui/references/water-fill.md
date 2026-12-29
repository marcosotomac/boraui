# Water Fill

How much is in, as water that has weight. Drag it and it swings, throws bubbles and takes a moment to calm down.

- **Use it when:** A goal people fill little by little: water, savings, storage.
- **Not when:** The number goes down as often as up.

```bash
npx shadcn@latest add marcosotomac/boraui/water-fill
```

```tsx
import { WaterFill } from "@/components/boraui/water-fill";

<WaterFill value={liters} goal={2.5} onChange={setLiters} />
```

## Props

- `value: number`
- `goal: number`
- `onChange?: (value: number) => void` Lets people drag the water.
- `step?: number` The smallest sip.
- `unit?: string`
- `label?: string`
- `color?: string`
- `bare?: boolean`

## Good to know

- Leave onChange out and it only shows.
- The arrows move it a sip at a time.
