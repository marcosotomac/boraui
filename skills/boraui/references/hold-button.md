# Hold Button

A confirmation you feel: wind fills the button while you hold it, and leaves if you let go.

- **Use it when:** One deliberate action can't be undone, such as deleting or publishing.
- **Not when:** The action is routine or can be undone. Use Button, or Soft Send.

```bash
npx shadcn@latest add marcosotomac/boraui/hold-button
```

```tsx
import { HoldButton } from "@/components/boraui/hold-button";

<HoldButton tone="danger" doneLabel="Backups deleted" onConfirm={() => deleteBackups()}>
  Delete 3 backups
</HoldButton>
```

## Props

- `children: ReactNode` Say what happens: "Delete 3 backups".
- `onConfirm: () => void | Promise<void>` Runs once the hold is complete. Reject to let the person try again.
- `holdMs?: number` How long to hold, in milliseconds. Longer for what can't be undone.
- `doneLabel?: ReactNode` Shown once it is done.
- `tone?: "primary" | "danger"`
- `disabled?: boolean`

## Good to know

- Space and Enter work too, by holding the key.
- Screen readers and voice control, which can only click, confirm with a second click.
