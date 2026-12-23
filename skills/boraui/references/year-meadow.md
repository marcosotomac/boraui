# Year Meadow

A year of work as a meadow. Every day is a blade of grass, the best ones bloom, and a small creature walks you to the day you point at.

- **Use it when:** You want people to enjoy a year of activity: contributions, runs, workouts.
- **Not when:** People compare exact amounts. Use Bar Chart.

```bash
npx shadcn@latest add marcosotomac/boraui/year-meadow
```

```tsx
import { YearMeadow } from "@/components/boraui/year-meadow";

<YearMeadow
  label="Contributions on GitHub"
  days={days.map((day) => ({ date: day.date, count: day.count }))}
  walker={{ name: "Pip", character: "sprout", hue: "pink" }}
/>
```

## Props

- `label: string` What grew here: "Contributions on GitHub".
- `days: MeadowDay[]` One blade of grass for each day, oldest first.
- `unit?: [one: string, many: string]` How one and several are called.
- `walker?: { name: string; character?: AgentCharacter; hue?: AgentHue }` Who walks to the day you point at.

## Types

```ts
export type MeadowDay = {
  /** Like "2026-03-14". */
  date: string;
  count: number;
};

// from "@/components/boraui/agent-mark"
export type AgentCharacter = "sail" | "puff" | "drop" | "crest" | "kite" | "pebble" | "peaks" | "clover" | "dome" | "reed" | "sprout" | "curl";

// from "@/components/boraui/agent-mark"
export type AgentHue = "blue" | "violet" | "teal" | "pink" | "green" | "ink";
```

## Good to know

- Arrow keys walk one day, Page Up and Page Down walk a month, and each day is read aloud.
- Keep the array stable between renders, or the meadow grows again.
- Short pale grass means nothing happened that day.
