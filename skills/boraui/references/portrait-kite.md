# Portrait Kite

A portrait that flies. The string pulls, the tail follows, and you can grab it or send it a gust.

- **Use it when:** You introduce one person: an author, a founder, a speaker.
- **Not when:** You show a team. Use Agent Fan or plain photos.

```bash
npx shadcn@latest add marcosotomac/boraui/portrait-kite
```

```tsx
import { PortraitKite } from "@/components/boraui/portrait-kite";

<div style={{ height: 520 }}>
  <PortraitKite src="/marco.jpg" alt="Marco" home={[0.55, 0.36]} hand={[0.2, 0.95]} />
</div>
```

## Props

- `src: string` A square photo works best, with the face in the middle.
- `alt: string` Who is in the photo.
- `size?: number` Width of the kite in pixels.
- `home?: [x: number, y: number]` Where it likes to fly, from 0 to 1 of the box: [across, down].
- `hand?: [x: number, y: number]` Where the string is held, from 0 to 1 of the box: [across, down].
- `bows?: number` Bows on the tail.

## Good to know

- It fills its parent, so give the parent a height.
- Place whoever holds the string at the hand point.
- With reduced motion it hangs still in a natural pose. It stops while it is out of view.
