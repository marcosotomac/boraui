# Feature Mosaic

What a product does in six tiles, and each tile holds a scene you can touch instead of an icon.

- **Use it when:** Your landing page explains several features at once.
- **Not when:** One feature carries the page. Give it the whole width.

```bash
npx shadcn@latest add marcosotomac/boraui/feature-mosaic
```

```tsx
import { FeatureMosaic } from "@/components/boraui/feature-mosaic";

<FeatureMosaic
  title="Every paper of a shipment, in one drawer"
  cells={[{ title: "Find", text: "Write the port and its folder comes up.", art: <IllustrationDrawer title="Shipments" folders={folders} /> }]}
/>
```

## Props

- `title: string`
- `description?: string`
- `cells: MosaicCell[]` Six fill it. The wide ones change sides on every row.

## Types

```ts
export type MosaicCell = { title: string; text: string; /** Whatever shows it working. An illustration, or the piece itself. */ art: ReactNode };
```

## Good to know

- The wide tile changes sides on every row, and on a phone they become one column.
- The art can be any piece, not only an illustration.
