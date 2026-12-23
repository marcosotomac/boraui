# Menu

Actions or a single choice, opened from a button.

- **Use it when:** There are several actions on one thing, or a choice like the model.
- **Not when:** There are more than about ten items. Use Command Menu.

```bash
npx shadcn@latest add marcosotomac/boraui/menu
```

```tsx
import { Menu } from "@/components/boraui/menu";

<Menu
  trigger="Sonnet"
  label="Model"
  items={[
    { label: "Opus", description: "Hard problems", checked: false, onSelect: () => {} },
    { label: "Sonnet", description: "Everyday work", checked: true, onSelect: () => {} },
  ]}
/>
```

## Props

- `trigger: ReactNode` What the button shows.
- `label?: string` Accessible name. Needed when the trigger is only an icon.
- `items: MenuItem[]`
- `align?: "start" | "end"` Edge of the button the menu lines up with.
- `hideArrow?: boolean` Hides the small arrow of the button.

## Types

```ts
export type MenuItem =
  | "separator"
  | {
      label: string;
      description?: string;
      icon?: ReactNode;
      /** Shown on the right. The menu doesn't listen for it. */
      shortcut?: string;
      /** Set it on every item of a single choice, such as a model picker. */
      checked?: boolean;
      danger?: boolean;
      disabled?: boolean;
      onSelect: () => void;
    };
```

## Good to know

- Arrow keys, Home, End and typing a name all work.
- Uses the native popover, so nothing can cover or clip it.
