# Gradient Shelf

Tall strips of light on a shelf. One opens wide, the rest make room, and every color comes off with a press.

- **Use it when:** Choosing or showing a palette: a brand page, a theme picker.
- **Not when:** You only need swatches. Use a row of buttons.

```bash
npx shadcn@latest add marcosotomac/boraui/gradient-shelf
```

```tsx
import { GradientShelf } from "@/components/boraui/gradient-shelf";

<GradientShelf onCopy={(color) => toast({ title: color })} />
```

## Props

- `gradients?: ShelfGradient[]` Between three and eight. The looks of Silk Gradient if you leave it out.
- `defaultOpen?: string` The one that starts wide.
- `onCopy?: (color: string) => void` Called with the color that was copied.
- `label?: string`

## Types

```ts
export type ShelfGradient = { name: string; colors: string[]; shape: SilkShape; seed?: number };

// from "@/components/boraui/silk-gradient"
export type SilkShape = "satin" | "arc" | "sweep";
```

## Good to know

- Pass your own gradients with five colors each.
- A press on a color copies it.
- It also opens with the keyboard, as the focus goes through.
