# Button

A button that keeps its width and keyboard focus while it loads.

- **Use it when:** Someone triggers an action.
- **Not when:** It goes to another page. Use a link.

```bash
npx shadcn@latest add marcosotomac/boraui/button
```

```tsx
import { Button } from "@/components/boraui/button";

<Button loading={saving} onClick={save}>
  Save changes
</Button>
```

## Props

- `variant?: "primary" | "secondary" | "ghost" | "danger"` One primary per view. Use danger only for actions that destroy something.
- `size?: "sm" | "md" | "lg"`
- `loading?: boolean` Shows moving gusts, ignores clicks and keeps both width and focus.
- `icon?: ReactNode` Icon before the label. An icon-only button also needs an aria-label.

## Good to know

- While loading it uses aria-disabled, not disabled, so keyboard focus stays.
- Loading also blocks form submission from that button.
- Accepts every native button prop. type defaults to "button".
