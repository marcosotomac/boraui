# Heat Calendar

A season of days at a glance. Drag over a stretch and it tells you what it adds up to.

- **Use it when:** Two to six months of something that happens daily.
- **Not when:** You have a whole year. Use Commit Calendar.

```bash
npx shadcn@latest add marcosotomac/boraui/heat-calendar
```

```tsx
import { HeatCalendar } from "@/components/boraui/heat-calendar";

<HeatCalendar
  label="Runs per day"
  days={[{ date: "2026-12-01", value: 12 }, { date: "2026-12-02", value: 4 }]}
  unit={["run", "runs"]}
  onRange={(range) => filter(range)}
/>
```

## Props

- `label: string` What is counted: "Runs per day".
- `days: { date: string; value: number }[]` One for each day, oldest first, without gaps. Dates as YYYY-MM-DD.
- `unit?: [one: string, many: string]` What one is called and what many are called: ["run", "runs"].
- `onRange?: (range: { from: string; to: string; total: number } | null) => void` Called when people drag over a few days, and with null when they let go of them.
- `actions?: ReactNode`

## Good to know

- With the keyboard, Shift and the arrows choose a stretch.
