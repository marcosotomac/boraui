# Click Wheel

The player that fits in a pocket. Turn the wheel with your finger, press the middle to go in and Menu to come back.

- **Use it when:** A short list deserves to be played with, such as agents, songs or places.
- **Not when:** The list is long or people are in a hurry. Use Command Menu.

```bash
npx shadcn@latest add marcosotomac/boraui/click-wheel
```

```tsx
import { ClickWheel } from "@/components/boraui/click-wheel";

<ClickWheel
  title="Agents"
  items={[{ id: "claude", label: "Claude Code", icon: <AiLogo brand="claude-code" size={15} />, note: "3m", view: <Run /> }]}
  onSelect={open}
/>
```

## Props

- `title: string` Shown on top of the list.
- `items: WheelItem[]`
- `onSelect?: (id: string) => void`
- `sound?: boolean` Clicks as it turns.
- `finish?: "graphite" | "silver"`

## Types

```ts
export type WheelItem = {
  id: string;
  label: string;
  /** A logo or an icon. */
  icon?: ReactNode;
  /** Short text on the right. */
  note?: string;
  /** What the screen shows when you go in. Without it, choosing only calls onSelect. */
  view?: ReactNode;
};
```

## Good to know

- The list is a real one: the arrows move, Enter goes in and Escape comes back.
- Each step ticks, and buzzes on phones that can.
- Without a view, pressing the middle only calls onSelect.
