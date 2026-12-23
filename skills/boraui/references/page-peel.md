# Page Peel

Two versions stacked like paper. Pull the top sheet away to compare them in the same spot.

- **Use it when:** Compare a before and an after that share their layout, like a page, a photo or a design.
- **Not when:** The change is a few words. Use Rewrite Text or File Diff.

```bash
npx shadcn@latest add marcosotomac/boraui/page-peel
```

```tsx
import { PagePeel } from "@/components/boraui/page-peel";

<PagePeel
  frontLabel="Your notes"
  backLabel="What Writer made"
  front={<img src="/before.png" alt="Handwritten notes" />}
  back={<img src="/after.png" alt="A launch plan in a table" />}
/>
```

## Props

- `front: ReactNode` The sheet on top: what there was before.
- `back: ReactNode` What waits underneath: what there is now. Same size as the front.
- `frontLabel: string`
- `backLabel: string`
- `defaultPeeled?: number` How much of the sheet is peeled at first, from 0 to 100.

## Good to know

- Drag anywhere on the sheet, or use the arrow keys.
- Both sheets are for looking at. Links and buttons inside them can’t be pressed.
