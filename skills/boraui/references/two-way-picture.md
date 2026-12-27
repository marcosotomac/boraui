# Two-way Picture

Two pictures under one ribbed lens, like the cards that change when you tilt them.

- **Use it when:** A before and an after, or two sides of the same idea.
- **Not when:** People need to compare details. Use Page Peel.

```bash
npx shadcn@latest add marcosotomac/boraui/two-way-picture
```

```tsx
import { TwoWayPicture } from "@/components/boraui/two-way-picture";

<TwoWayPicture
  label="The office"
  views={["By day", "By night"]}
  front={<img src="/day.jpg" alt="" />}
  back={<img src="/night.jpg" alt="" />}
/>
```

## Props

- `front: ReactNode` What you see from the left. A picture or any drawing.
- `back: ReactNode` What you see from the right.
- `views: [string, string]` The names of both views, read aloud as you turn it.
- `label: string` What the picture is.
- `ribs?: number` Vertical lenses across the picture.
- `ratio?: number` Width divided by height.

## Good to know

- It is a slider, so the arrows and touch turn it too.
- Any drawing works, not only photos.
