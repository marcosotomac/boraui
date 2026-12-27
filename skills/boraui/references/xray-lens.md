# X-ray Lens

A lens over your interface. Through it you see what is behind: the query, the code or the drawing.

- **Use it when:** Showing where an answer came from, or how something is made.
- **Not when:** People need to read all of what is behind. Use tabs.

```bash
npx shadcn@latest add marcosotomac/boraui/xray-lens
```

```tsx
import { XrayLens } from "@/components/boraui/xray-lens";

<XrayLens under={<Query />}>
  <Answer />
</XrayLens>
```

## Props

- `children: ReactNode` What everyone sees. It keeps working under the lens.
- `under: ReactNode` What is behind it, in the same places. Decoration for screen readers.
- `size?: number` Width of the lens in pixels.
- `rest?: [number, number]` Where the lens waits, from 0 to 1 on each side.

## Good to know

- Both layers share the same box, so place things in the same spots.
- What is on top keeps working. On touch screens people drag the lens.
- Screen readers skip what is behind, so offer it somewhere else too.
