# Glance

One number you can read from across the room, and room for the drawing that explains it. All the others are built on it.

- **Use it when:** You need a glance that isn’t here yet.
- **Not when:** One of the ready ones says it already.

```bash
npx shadcn@latest add marcosotomac/boraui/glance
```

```tsx
import { Glance } from "@/components/boraui/glance";

<Glance label="Battery" icon={<BatteryIcon />} value={82} unit="%" side="Charging" color="#5fe08a">
  <YourDrawing />
</Glance>
```

## Props

- `label: string` What it is, for people who can’t see it.
- `icon?: ReactNode`
- `value?: ReactNode` Numbers roll. Anything else is shown as it is.
- `format?: Intl.NumberFormatOptions` Intl.NumberFormat options for the number.
- `unit?: ReactNode`
- `side?: ReactNode` The small word on the other side.
- `color?: string` The color of the icon and the small word.
- `bare?: boolean` Leaves out the black plate, to put several on one.
- `children?: ReactNode`

## Good to know

- Numbers roll to their next value.
- Pass bare to put several on one dark surface.
- GlanceScrub lets people read any drawing with a finger, the mouse or the arrows, and useGlide moves its numbers softly.
