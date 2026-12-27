# Apple Watch

A watch to wear on your page. The crown turns, the apps float in their hive, and what needs you taps you on the wrist.

- **Use it when:** Showing what your product does when people are away from the desk: a quick yes, a number, a nudge.
- **Not when:** People need to read or write. Use iPad Home or Mac Desktop.

```bash
npx shadcn@latest add marcosotomac/boraui/apple-watch
```

```tsx
import { AppleWatch } from "@/components/boraui/apple-watch";

<AppleWatch
  apps={[{ id: "runs", name: "Runs", icon: <RunsIcon />, children: <Runs /> }]}
  gauges={[{ label: "Claude", value: 62, icon: <AiLogo brand="claude" size={23} /> }]}
  alert={{
    id: "push",
    app: "Claude Code",
    icon: <AiLogo brand="claude-code" size={34} />,
    title: "Push to main?",
    actions: [{ label: "Yes, go on", main: true, onPress: approve }],
  }}
/>
```

## Props

- `apps: WatchApp[]` They live in a hive. The first one sits in the middle, and nineteen fill it nicely.
- `gauges?: WatchGauge[]` Three small ones for the faces, from 0 to 100.
- `now?: { icon?: ReactNode; title: string; text: string; progress?: number }` What is going on right now, across the face.
- `cards?: { id: string; content: ReactNode }[]` They come up from under the face when you turn the crown.
- `alert?: WatchAlert | null` Taps the wrist, shows who it is and then what they want.
- `onAlertEnd?: (id: string) => void` Called when the alert is gone, answered or not.
- `onOpen?: (id: string) => void` Called with the apps that have nothing inside.
- `defaultFace?: "modular" | "contour" | "tall"`
- `defaultView?: "face" | "apps"`
- `accent?: string` The color of the faces.
- `finish?: "black" | "silver" | "natural"`
- `band?: string` The color of the band.
- `size?: number` Width of the whole thing, band and crown too.
- `sound?: boolean`
- `time?: string` Fixes the clock, as in "10:09". It tells the real time if you leave it out.
- `label?: string`

## Types

```ts
export type WatchApp = {
  id: string;
  name: string;
  icon: ReactNode;
  /** The color of its circle. White if you leave it out, "none" for icons that fill it. */
  tile?: string;
  /** What it shows when it opens. Without it, pressing the app only calls onOpen. */
  children?: ReactNode;
};

export type WatchGauge = { label: string; value: number; icon?: ReactNode; color?: string };

export type WatchAlert = {
  /** Another id, another tap on the wrist. */
  id: string;
  app: string;
  icon: ReactNode;
  title: string;
  text?: string;
  actions?: { label: string; onPress: () => void; main?: boolean; done?: string }[];
};
```

## Good to know

- The crown takes the wheel, a drag or the arrow keys. In the hive it brings the apps closer until you fall into one.
- Nineteen apps fill the hive nicely. The ones with nothing inside only call onOpen.
- A new id in alert is a new tap on the wrist.
- Swipe the face or use the arrows to change it. The cards wait under it.
- On phones that can, it buzzes with each step of the crown.
