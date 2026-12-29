# Pulse Zones

A heart that beats at the real pace. Every stretch keeps its lowest and highest, and a pearl shows which zone you are in.

- **Use it when:** A heart rate, or any pace with zones.
- **Not when:** There are no zones. Use Ping Line.

```bash
npx shadcn@latest add marcosotomac/boraui/pulse-zones
```

```tsx
import { PulseZones } from "@/components/boraui/pulse-zones";

<PulseZones bpm={135} history={[[118, 126], [121, 131], …]} max={190} />
```

## Props

- `bpm: number` Beats per minute now. The heart beats at this pace.
- `history: [low: number, high: number][]` The lowest and the highest of each stretch, the oldest first.
- `max?: number` The most this person should reach.
- `label?: string`
- `bare?: boolean`

## Good to know

- The zones are the five of training, from half of max up.
- With reduced motion the heart rests.
