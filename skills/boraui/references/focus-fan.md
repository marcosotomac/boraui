# Focus Fan

A hand of cards that lifts your choice to the front.

- **Use it when:** A handful of visual options deserve a closer look.
- **Not when:** The labels are long or the list is large. Use a menu.

```bash
npx shadcn@latest add marcosotomac/boraui/focus-fan
```

```tsx
import { FocusFan } from "@/components/boraui/focus-fan";

<FocusFan label="Model" items={choices} value={model} onChange={setModel} />
```

## Props

- `label: string`
- `items: { id: string; label: string; face: ReactNode }[]` A short set of non-interactive card faces, ideally three to five.
- `value: string`
- `onChange: (id: string) => void`

## Good to know

- Each face is decorative. Provide a unique id and readable label per choice. Arrow keys switch cards.
