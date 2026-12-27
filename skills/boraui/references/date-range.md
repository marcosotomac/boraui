# Date Range

Two dates in one gesture. Press a day and pull, and a ribbon unrolls week by week.

- **Use it when:** People look at a period: reports, invoices, bookings.
- **Not when:** They need one date. Use a native date input.

```bash
npx shadcn@latest add marcosotomac/boraui/date-range
```

```tsx
import { DateRange } from "@/components/boraui/date-range";

<DateRange
  value={{ from: "2026-12-19", to: "2026-12-26" }}
  today="2026-12-26"
  onApply={setPeriod}
/>
```

## Props

- `value: DateRangeValue | null` Two days as YYYY-MM-DD, or null.
- `onApply: (value: DateRangeValue) => void` Called with "Apply".
- `onCancel?: () => void`
- `today: string` The current day as YYYY-MM-DD, in the time zone of the person.
- `presets?: { label: string; from: string; to: string }[]` Shortcuts. Defaults to the usual ones.
- `min?: string` First day that can be chosen.
- `max?: string` Last day that can be chosen.
- `locale?: string` Language of the months and days.

## Types

```ts
export type DateRangeValue = { from: string; to: string };
```

## Good to know

- Pull, press twice or type the dates. Pull an end to change only that one.
- Arrows move by day and week, Page Up and Page Down by month, and Enter chooses.
- Dates are plain text, YYYY-MM-DD, so no time zone moves them.
- On narrow screens it shows one month.
