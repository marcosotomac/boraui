# Toast

A short confirmation, with room for Undo.

- **Use it when:** Something finished and people may want to undo it.
- **Not when:** People must act on it. Show it in the page.

```bash
npx shadcn@latest add marcosotomac/boraui/toast
```

```tsx
import { toast, Toaster } from "@/components/boraui/toast";

// once, near the root
<Toaster />

// anywhere
toast({ title: "Project archived", action: { label: "Undo", onClick: restore } });
```

## Props

- `title: string`
- `description?: string`
- `tone?: "neutral" | "success" | "danger"`
- `action?: { label: string; onClick: () => void }` For example Undo. The toast closes after it runs.
- `duration?: number` Milliseconds. Errors and toasts with an action stay longer by default.

## Types

```ts
export type ToastOptions = {
  title: string;
  description?: string;
  tone?: "neutral" | "success" | "danger";
  /** For example Undo. The toast closes after it runs. */
  action?: { label: string; onClick: () => void };
  /** Milliseconds. Errors and toasts with an action stay longer by default. */
  duration?: number;
};

export type ToasterProps = {
  /** Most toasts on screen at once. The rest wait their turn. */
  limit?: number;
};
```

## Good to know

- Hover or focus stops the clock.
- Errors that block the task belong next to their cause, not here.
