# Load Dials

How hard a machine is working. Dials that breathe with it, turn red when it is too much, and tell you what is left when you come close.

- **Use it when:** One to three things that go from empty to full.
- **Not when:** There are more than four. Use Bar Chart.

```bash
npx shadcn@latest add marcosotomac/boraui/load-dials
```

```tsx
import { LoadDials } from "@/components/boraui/load-dials";

<LoadDials items={[{ id: "cpu", label: "CPU", value: 56 }, { id: "ram", label: "RAM", value: 71 }]} />
```

## Props

- `items: { id: string; label: string; value: number; look?: "ticks" | "arc"; color?: string }[]` Each one from 0 to 100.
- `limit?: number` From here on it turns red.
- `label?: string`
- `bare?: boolean`

## Good to know

- They take turns between ticks and an arc. Choose with look.
- From limit on, 88 if you don’t say, they turn red.
