# Command Menu

Search every action from the keyboard.

- **Use it when:** The app has many places or actions and frequent users.
- **Not when:** There are a few actions. Show them.

```bash
npx shadcn@latest add marcosotomac/boraui/command-menu
```

```tsx
import { CommandMenu } from "@/components/boraui/command-menu";

<CommandMenu
  open={open}
  onOpenChange={setOpen}
  commands={[{ id: "new", label: "New chat", group: "Chats", shortcut: "N", onSelect: createChat }]}
/>
```

## Props

- `open: boolean`
- `onOpenChange: (open: boolean) => void`
- `commands: Command[]`
- `placeholder?: string`
- `hotkey?: boolean` Opens and closes with Command K or Control K.

## Types

```ts
export type Command = {
  id: string;
  label: string;
  /** Commands with the same group are shown together. */
  group?: string;
  /** Other words people may type. */
  keywords?: string;
  icon?: ReactNode;
  /** Shown on the right. The menu doesn't listen for it. */
  shortcut?: string;
  onSelect: () => void;
};
```

## Good to know

- Opens with Command K or Control K. Offer a visible button too.
- Search ignores accents and word order.
