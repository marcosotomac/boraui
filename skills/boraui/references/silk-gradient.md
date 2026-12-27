# Silk Gradient

Light on cloth, on the edge of a planet, or in one long stroke, with real grain. It moves so slowly that you notice it later.

- **Use it when:** A cover, a wallpaper or a card deserves light with character.
- **Not when:** There is small text over it. Use a plain surface.

```bash
npx shadcn@latest add marcosotomac/boraui/silk-gradient
```

```tsx
import { SilkGradient } from "@/components/boraui/silk-gradient";

<SilkGradient look="Ember" style={{ height: 420 }}>
  <h1>Good evening</h1>
</SilkGradient>
```

## Props

- `look?: SilkLook`
- `colors?: string[]` Your own five colors, from the ground to the brightest edge. Six digits each, like #b5452b.
- `shape?: SilkShape` Folds of cloth, the edge of a planet, or one stroke across.
- `grain?: number` How sandy it is, from 0 to 1.
- `speed?: number` How fast it moves. 0 keeps it still.
- `seed?: number` Another number, another composition.
- `children?: ReactNode` What goes over it.
- `style?: CSSProperties`

## Types

```ts
export type SilkLook = keyof typeof silkLooks;

export type SilkShape = "satin" | "arc" | "sweep";
```

## Good to know

- All of them share one WebGL painter, so you can have many on a page.
- It rests out of view, and stays still with reduced motion.
- Without WebGL you still get the colors, as a plain gradient.
- Check the contrast of what you put over it.
