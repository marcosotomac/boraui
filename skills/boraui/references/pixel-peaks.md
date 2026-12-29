# Pixel Peaks

A high lake in the Andes. Clouds pass, the water breaks the mountain in strips, and the llamas eat.

- **Use it when:** A first screen with room for a headline in the sky.
- **Not when:** The page is small or full of text. Use a plain color.

```bash
npx shadcn@latest add marcosotomac/boraui/pixel-peaks
```

```tsx
import { PixelPeaks } from "@/components/boraui/pixel-peaks";

<PixelPeaks look="Dawn">
  <h1>See the whole range</h1>
</PixelPeaks>
```

## Props

- `look?: keyof typeof peakLooks` The hour of the day.
- `colors?: readonly string[]` Your own twenty colors.

## Types

```ts
// from "@/components/boraui/pixel-scene"
export type PixelSceneProps = {
  /** The whole palette, in the order the scene expects. Six digits each. */
  colors: readonly string[];
  draw: (brush: PixelBrush) => void;
  /** Side of an art pixel on screen. Without it, the scene picks the one that fits its size. */
  pixel?: number;
  /** 0 keeps it still. */
  speed?: number;
  /** What goes over it. */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

// from "@/components/boraui/pixel-scene"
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

- Place it in a box with a height. It fills it and picks the size of its pixels.
- Pass colors to paint it with the palette of your brand.
- With reduced motion, or with speed 0, it is a still picture.
