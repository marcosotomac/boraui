# Returns Calendar

Good and bad months, year after year. The stronger the month, the stronger the color, and the year adds them up as money does.

- **Use it when:** Monthly results over several years, good and bad.
- **Not when:** You only have one year. Use Bar Chart.

```bash
npx shadcn@latest add marcosotomac/boraui/returns-calendar
```

```tsx
import { ReturnsCalendar } from "@/components/boraui/returns-calendar";

<ReturnsCalendar label="Monthly returns" years={[{ year: 2026, months: [4.1, -2.3, 6, 1.2, 0.4, 3.8, null, null, null, null, null, null] }]} />
```

## Props

- `label: string` Whose returns: "Apple, monthly returns".
- `years: { year: number; months: (number | null)[] }[]` Oldest first. Twelve months each, in percent, and null for the ones that haven't happened.
- `mark?: ReactNode`

## Good to know

- Totals are compounded, not summed.
- Use null for months that haven’t happened.
