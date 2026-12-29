# Rollout Screen

One line decides which releases go on. Drag it across every build you shipped.

- **Use it when:** You release to a few people first and stop when something breaks.
- **Not when:** You only want to say that things work. Use Status Page.

```bash
npx shadcn@latest add marcosotomac/boraui/rollout-screen
```

```tsx
import { RolloutScreen } from "@/components/boraui/rollout-screen";

<RolloutScreen
  frame={frame}
  builds={[{ platform: "iOS", rates: [99.71, 99.84] }]}
  releases={releases}
  stages={["Team", "5%", "25%", "50%", "Everybody"]}
  gate={gate}
  onGate={setGate}
  figures={figures}
  onRollBack={(release) => rollBack(release)}
/>
```

## Props

- `frame: Omit<DeskFrameProps, "children">`
- `figures: { label: string; value: string; note: string; bars: number[] }[]`
- `builds: { platform: string; rates: number[] }[]` Every build of the last weeks, by platform. They are the dots.
- `from?: number` Where the scale of the dots begins, in percent.
- `releases: Rollout[]`
- `stages: string[]` Names of the stages, from the first people to everybody.
- `gate: number` The rate a build has to reach to go on.
- `onGate: (rate: number) => void`
- `onRollBack: (release: string) => void | Promise<void>`

## Types

```ts
// from "@/components/boraui/desk-frame"
export type DeskFrameProps = {
  brand: { name: string; logo: ReactNode };
  /** The company or team that is open. */
  team?: { name: string; note?: string };
  nav: DeskPlace[];
  groups?: { label: string; items: DeskPlace[] }[];
  current: string;
  onNavigate?: (id: string) => void;
  /** Something that fills up, at the bottom. */
  meter?: { label: string; value: string; of?: string; part: number };
  person: { name: string; role: string };
  /** What the page is called, or the way to it. */
  title: ReactNode;
  /** A few quiet words beside the title. */
  note?: ReactNode;
  tools?: ReactNode;
  /** The one color of the app. */
  accent?: string;
  /** Follows the page if you leave it out. */
  tone?: "light" | "dark";
  children: ReactNode;
  className?: string;
};

// from "@/components/boraui/desk-frame"
export type DeskPlace = { id: string; label: string; icon?: DeskIconName | ReactNode; count?: number; /** A dot instead of an icon. */ dot?: string; note?: string };

// from "@/components/boraui/desk-frame"
export type DeskIconName = "home" | "inbox" | "money" | "people" | "person" | "send" | "calendar" | "clock" | "link" | "target" | "layers" | "bug" | "flag" | "chart" | "shield" | "key" | "bell" | "book" | "ticket" | "phone" | "bot" | "pulse" | "route" | "scale" | "alarm" | "sliders" | "building" | "warning" | "search" | "plus" | "chat" | "folder" | "down" | "check" | "back" | "lock";

export type Rollout = {
  id: string;
  app: string;
  version: string;
  platform: string;
  /** Sessions without a crash, in percent: 99.62. */
  rate: number;
  /** How many of the stages it has passed. */
  stage: number;
  since: string;
  crashes?: { title: string; where: string; count: number }[];
};
```

## Good to know

- The gate is a slider: arrow keys move it by 0.05 points and Page Up by 0.25.
- What is held is worked out from the gate, so the table, the count and the panel always agree.
