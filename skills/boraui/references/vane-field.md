# Vane Field

A field of small weather vanes. The cursor is the wind, and a press sends a gust across.

- **Use it when:** The background of a short message, a call to action or an empty state.
- **Not when:** There is a lot of content on top.

```bash
npx shadcn@latest add marcosotomac/boraui/vane-field
```

```tsx
import { VaneField } from "@/components/boraui/vane-field";

<VaneField>
  <h2>Start with one agent</h2>
  <Button>Create it</Button>
</VaneField>
```

## Props

- `children?: ReactNode` What sits on the field, such as a title and a button.
- `gap?: number` Pixels between two vanes.
- `reach?: number` Pixels around the cursor that feel its wind.

## Good to know

- It stops drawing when the wind stops.
- With reduced motion the vanes stay still.
