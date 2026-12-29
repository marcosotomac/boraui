# Flight Arc

Where the plane is. Take it by the hand and fly ahead to see what time it will be.

- **Use it when:** One trip from one place to another: a flight, a package, a ride.
- **Not when:** There are several stops.

```bash
npx shadcn@latest add marcosotomac/boraui/flight-arc
```

```tsx
import { FlightArc } from "@/components/boraui/flight-arc";

<FlightArc from="LIM" to="CDG" departs="19:35" arrives="15:20" minutes={705} progress={0.46} />
```

## Props

- `from: string`
- `to: string`
- `departs: string` Local time, as in "09:15".
- `arrives: string`
- `minutes: number` How long it flies.
- `progress: number` From 0 to 1.
- `color?: string`
- `bare?: boolean`

## Good to know

- Times are local, as on the ticket, and minutes says how long it really takes.
- When they let go, the plane returns to where it is.
