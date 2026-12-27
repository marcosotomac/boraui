# Odds Card

What people think will happen. Pass over the line and every number goes back to that moment; press one to say what you think.

- **Use it when:** A team or an audience guesses together: a release date, a game, a vote.
- **Not when:** Real money is at stake and the law asks for more than a card.

```bash
npx shadcn@latest add marcosotomac/boraui/odds-card
```

```tsx
import { OddsCard } from "@/components/boraui/odds-card";

<OddsCard
  title="Will the release ship on Friday?"
  odds={[{ id: "yes", label: "Yes", chance: 78, past: lastMonth }, { id: "no", label: "No", chance: 22 }]}
  onPick={(id, points) => save(id, points)}
/>
```

## Props

- `title: string`
- `icon?: ReactNode`
- `when?: string` When it ends: "Closes Friday".
- `live?: boolean` It is happening right now.
- `volume?: string` How much is on it: "12.4k points".
- `odds: Odd[]`
- `stakes?: number[]` What people can put on it.
- `unit?: string`
- `onPick?: (id: string, stake: number) => void` Called with the outcome and how much. Leave it out to only show the odds.
- `whenOf?: (index: number, count: number) => string` Says when each point of the past was.

## Types

```ts
export type Odd = {
  id: string;
  label: string;
  /** How likely it is, from 0 to 100. */
  chance: number;
  /** How likely it was, from the oldest to now. All of them as long. */
  past?: number[];
  icon?: ReactNode;
  color?: string;
};
```

## Good to know

- The past is optional. All of the lines need as many points.
- The arrows also go back in time.
- Use whenOf to say when each point was.
- Without onPick it only shows the odds.
