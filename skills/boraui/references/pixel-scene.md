# Pixel Scene

The easel under the pixel backgrounds: a closed palette, an ordered dither, layers that slide, and the pace of old films.

- **Use it when:** You want a pixel scene that isn’t here yet.
- **Not when:** One of the ready ones fits. Change its colors.

```bash
npx shadcn@latest add marcosotomac/boraui/pixel-scene
```

```tsx
import { PixelScene } from "@/components/boraui/pixel-scene";

<PixelScene
  colors={["#0b2f33", "#1f7a7c", "#f7efd8"]}
  draw={(b) => { for (let x = 0; x < b.w; x++) for (let y = 0; y < b.h; y++) b.shade(x, y, [0, 1, 2], y / b.h); }}
/>
```

## Props

- `colors: readonly string[]` The whole palette, in the order the scene expects. Six digits each.
- `draw: (brush: PixelBrush) => void`
- `pixel?: number` Side of an art pixel on screen. Without it, the scene picks the one that fits its size.
- `speed?: number` 0 keeps it still.
- `children?: ReactNode` What goes over it.
- `style?: CSSProperties`

## Types

```ts
export type PixelBrush = {
  /** Size in art pixels. */
  w: number;
  h: number;
  /** Seconds of the scene. */
  t: number;
  /** Where the pointer is, softly, from -1 to 1. */
  x: number;
  y: number;
  dot: (x: number, y: number, color: number) => void;
  box: (x: number, y: number, w: number, h: number, color: number) => void;
  /** Picks between the colors of a ramp with an ordered dither. `value` goes from 0 to 1. */
  shade: (x: number, y: number, ramp: readonly number[], value: number) => void;
  /** True for the share of the pixels that `value` says, always the same ones. */
  sift: (x: number, y: number, value: number) => boolean;
  /** The color that is already there. */
  at: (x: number, y: number) => number;
  /** A drawing made of letters. Spaces are left empty. */
  sprite: (rows: readonly string[], x: number, y: number, key: Record<string, number>, flip?: boolean) => void;
  /** Paints once and keeps it. It can slide up to 16 pixels to the sides. */
  layer: (name: string, slide: number, paint: (brush: PixelBrush) => void) => void;
};
```

## Good to know

- draw runs twelve times a second, only while people can see it. Paint what stays still inside layer, and it is kept.
- The brush works in art pixels and in places of the palette, never in colors.
- What you put in children goes over the scene.
