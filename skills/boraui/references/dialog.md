# Dialog

A focused question or a short form above the page.

- **Use it when:** People must finish or cancel before going on.
- **Not when:** It can be shown in the page.

```bash
npx shadcn@latest add marcosotomac/boraui/dialog
```

```tsx
import { Dialog } from "@/components/boraui/dialog";

<Dialog
  open={open}
  onClose={() => setOpen(false)}
  title="Rename project"
  footer={<Button onClick={rename}>Rename</Button>}
>
  <TextField label="Name" value={name} onChange={(event) => setName(event.target.value)} />
</Dialog>
```

## Props

- `open: boolean`
- `onClose: () => void` Called by Escape, the close button and a click outside.
- `title: string`
- `description?: ReactNode`
- `children?: ReactNode`
- `footer?: ReactNode` Buttons. Put the main action last.
- `strict?: boolean` Ignores clicks outside and hides the close button. Use it when closing would lose work.

## Good to know

- Uses the native dialog: focus stays inside and returns when it closes.
