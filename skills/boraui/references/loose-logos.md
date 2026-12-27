# Loose Logos

Logos with weight. They fall, roll and pile up, and you can pick one up and throw it.

- **Use it when:** The end of a page or a playful way to pick a few apps.
- **Not when:** The order matters.

```bash
npx shadcn@latest add marcosotomac/boraui/loose-logos
```

```tsx
import { LooseLogos } from "@/components/boraui/loose-logos";

<LooseLogos
  items={[{ id: "gmail", name: "Gmail", logo: <AppLogo app="gmail" size={28} label={null} /> }]}
  onSelect={toggle}
/>
```

## Props

- `items: LooseLogosItem[]` Eight to twenty fill the box well.
- `onSelect?: (id: string) => void` Makes each one a button. Dragging it doesn't count as a press.
- `size?: number` Width of each piece in pixels.
- `height?: number` Height of the box in pixels.
- `label?: string` Accessible name of the list.

## Types

```ts
export type LooseLogosItem = { id: string; name: string; logo: ReactNode };
```

## Good to know

- They sleep when they stop, so they cost nothing.
- Dragging one doesn’t press it.
- With reduced motion they are already in their pile.
