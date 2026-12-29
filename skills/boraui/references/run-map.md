# Run Map

The way you ran, drawn as you ran it. Slide over the map and go back to any point: how far, how long, how fast.

- **Use it when:** A run, a ride or a delivery that is over or still going.
- **Not when:** People need to find their way. Use a real map.

```bash
npx shadcn@latest add marcosotomac/boraui/run-map
```

```tsx
import { RunMap } from "@/components/boraui/run-map";

<RunMap distance={5.24} seconds={1602} route={[[38, 142], [50, 134], …]} />
```

## Props

- `distance: number` Kilometers, or whatever `unit` says.
- `seconds: number` How long it took.
- `route: [x: number, y: number][]` The way, as points in a box of 220 by 180.
- `progress?: number` How much of the way is done, from 0 to 1.
- `unit?: string`
- `map?: ReactNode` Your own map, 220 by 180.
- `label?: string`
- `color?: string`
- `bare?: boolean`

## Good to know

- The route lives in a box of 220 by 180.
- Pass map to put your own picture under it.
