# Mac Mouse

The mouse that is all glass. It leans under your finger, clicks on both sides, and light runs under it when you stroke.

- **Use it when:** It goes next to Mac Keyboard, on a desk people can touch.
- **Not when:** People need a real control. This one is for play.

```bash
npx shadcn@latest add marcosotomac/boraui/mac-mouse
```

```tsx
import { MacMouse } from "@/components/boraui/mac-mouse";

<MacMouse onPress={(side) => say(side)} onStroke={(x, y) => pan(x, y)} />
```

## Props

- `onPress?: (side: "left" | "right") => void` Called with a click on the left or the right half.
- `onStroke?: (x: number, y: number) => void` Called while a finger strokes it, with the pixels it moved.
- `live?: boolean` It also clicks when people click anywhere on the page.
- `sound?: boolean`
- `finish?: "midnight" | "silver"`

## Good to know

- It also leans when people click anywhere else on the page. Turn that off with live.
- On phones it buzzes in small steps while you stroke it.
- It is a picture for screen readers.
- It takes the width of its place.
