# Gust Field

Write one line and press Enter: the wind takes it, letter by letter. If something goes wrong, it brings it back.

- **Use it when:** One field deserves the whole stage: a waiting list, a newsletter, a wish.
- **Not when:** People fill several fields. Use Text Field.

```bash
npx shadcn@latest add marcosotomac/boraui/gust-field
```

```tsx
import { GustField } from "@/components/boraui/gust-field";

<GustField
  label="Your email"
  type="email"
  hints={["you@example.com", "ana@acme.com"]}
  onSend={join}
  done="Check your inbox"
/>
```

## Props

- `label: string`
- `type?: "text" | "email" | "search"`
- `hints?: string[]` They take turns while the field is empty.
- `onSend: (value: string) => void | Promise<void>` Runs while the words fly. Reject with a reason and they come back.
- `done?: string` Shown once it is done.
- `sound?: boolean`

## Good to know

- The hints take turns while the field is empty.
- Reject in onSend and the words return, with your reason under them.
- With reduced motion the words leave at once.
