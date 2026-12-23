# Preview Rail

A row of small ticks. Move along it and each one shows you where it leads.

- **Use it when:** Many places to go and little room, such as the edge of a canvas.
- **Not when:** There are fewer than four. Use Wind Tabs.

```bash
npx shadcn@latest add marcosotomac/boraui/preview-rail
```

```tsx
import { PreviewRail } from "@/components/boraui/preview-rail";

<PreviewRail
  label="Your workspace"
  items={[{ id: "runs", label: "Runs", description: "Jobs that repeat.", preview: <Runs /> }]}
  value={current}
  onChange={setCurrent}
/>
```

## Props

- `items: PreviewRailItem[]` One tick for each place you can go.
- `value: string` Where the person is now.
- `onChange: (id: string) => void`
- `orientation?: "vertical" | "horizontal"` A column at the side, or a row at the bottom.
- `label?: string` Accessible name.

## Types

```ts
export type PreviewRailItem = { id: string; label: string; description?: string; preview?: ReactNode };
```

## Good to know

- The arrows move through it, Home and End go to the ends and Enter chooses.
- The preview is a picture. Don’t put buttons in it.
