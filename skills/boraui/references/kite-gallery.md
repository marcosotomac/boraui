# Kite Gallery

A list of big names. The one you point at holds its picture by a string, like a kite.

- **Use it when:** Showing works, places or people by their name first.
- **Not when:** The picture matters more than the name. Use Picture Blinds.

```bash
npx shadcn@latest add marcosotomac/boraui/kite-gallery
```

```tsx
import { KiteGallery } from "@/components/boraui/kite-gallery";

<KiteGallery
  label="Work"
  items={[{ id: "miga", title: "Miga", note: "Lisbon", picture: <img src="/miga.jpg" alt="" /> }]}
  onSelect={open}
/>
```

## Props

- `items: KiteGalleryItem[]` Works, places or people. Short titles look best.
- `defaultActive?: string` The one in the air at first.
- `onSelect?: (id: string) => void` Called when someone presses a title.
- `label?: string` Accessible name of the list.

## Types

```ts
export type KiteGalleryItem = { id: string; title: string; note?: string; picture: ReactNode };
```

## Good to know

- The picture is decoration for screen readers, so say what matters in the title and the note.
- In a narrow space the picture stays above the names, without the string.
