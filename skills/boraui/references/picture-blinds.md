# Picture Blinds

Pictures as the slats of a blind. The one you touch opens and the others make room.

- **Use it when:** Showing four to seven places or works with a picture each.
- **Not when:** People need to compare them side by side.

```bash
npx shadcn@latest add marcosotomac/boraui/picture-blinds
```

```tsx
import { PictureBlinds } from "@/components/boraui/picture-blinds";

<PictureBlinds
  label="Your workspace"
  items={[{ id: "memory", title: "Memory", note: "84 notes", picture: <IllustrationMemory /> }]}
  onSelect={open}
/>
```

## Props

- `items: PictureBlind[]` Four to eight pictures. The titles stay in view, so keep them short.
- `defaultOpen?: string` The one that starts open.
- `onSelect?: (id: string) => void` Called when someone presses the picture that is already open.
- `label?: string` Accessible name of the group.

## Types

```ts
export type PictureBlind = { id: string; title: string; note?: string; picture: ReactNode };
```

## Good to know

- On a narrow screen the slats lie down.
- By touch, the first press opens a slat and the second one selects it.
- A photo works too: pass an img that covers the space.
