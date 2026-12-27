# Scroll Ruler

The scrollbar as a ruler. Its lines swell where you are, a card says what part it is, and you can take it by the hand and go.

- **Use it when:** A long story, a launch page or a report with clear parts.
- **Not when:** The page has only one or two screens. Use nothing.

```bash
npx shadcn@latest add marcosotomac/boraui/scroll-ruler
```

```tsx
import { ScrollRuler } from "@/components/boraui/scroll-ruler";

<ScrollRuler
  stops={[{ id: "morning", title: "Morning", peek: <img src="/morning.jpg" alt="" /> }]}
  within={box}
/>
```

## Props

- `stops: RulerStop[]`
- `within?: RefObject<HTMLElement | null>` What scrolls. The page if you leave it out.
- `side?: "left" | "right"`
- `label?: string`

## Types

```ts
export type RulerStop = {
  /** The id of the part of the page it stands for. */
  id: string;
  title: string;
  /** A picture or a line for its card. */
  peek?: ReactNode;
};
```

## Good to know

- Each stop is the id of a part of the page.
- Without within it follows the whole page: put it in a fixed box with a height.
- The arrows go from part to part.
