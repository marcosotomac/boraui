# Commit Calendar

The calendar every developer knows, a year of days in one bar. A breeze fills it in, and the days near the pointer rise to meet it.

- **Use it when:** Show when somebody works: commits, runs, posts.
- **Not when:** You have less than two months. Use Bar Chart.

```bash
npx shadcn@latest add marcosotomac/boraui/commit-calendar
```

```tsx
import { CommitCalendar } from "@/components/boraui/commit-calendar";

<CommitCalendar
  label="Contributions on GitHub"
  days={days.map((day) => ({ date: day.date, count: day.count }))}
/>
```

## Props

- `label: string` What is counted: "Contributions on GitHub".
- `days: CalendarDay[]` Every day in a row, oldest first. A year fits well.
- `unit?: [one: string, many: string]` How one and several are called.

## Types

```ts
export type CalendarDay = {
  /** Like "2026-03-14". */
  date: string;
  count: number;
};
```

## Good to know

- Left and right move a week, up and down move a day, and each day is read aloud.
- Colors follow quartiles of the busy days, so one huge day doesn’t fade the others.
- Pass every day, also those with zero.
