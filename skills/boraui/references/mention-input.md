# Mention Input

Write @ and call an app by its name. It drops into the tray and goes with the message.

- **Use it when:** A message can bring in apps, files or other agents.
- **Not when:** There are only two or three choices. Use Tool Input.

```bash
npx shadcn@latest add marcosotomac/boraui/mention-input
```

```tsx
import { MentionInput } from "@/components/boraui/mention-input";

<MentionInput
  options={[
    { id: "gmail", name: "Gmail", description: "Reads and drafts email", logo: <AppLogo app="gmail" size={20} label={null} /> },
  ]}
  onSend={({ text, mentions }) => ask(text, mentions)}
/>
```

## Props

- `options: Mention[]` The apps, files or agents that @ can call.
- `onSend: (message: { text: string; mentions: string[] }) => void | Promise<void>` Return a promise: if it rejects, everything comes back.
- `busy?: boolean` The answer is on its way, so sending waits.
- `placeholder?: string`
- `label?: string` Accessible name of the field.

## Types

```ts
export type Mention = { id: string; name: string; description?: string; logo: ReactNode };
```

## Good to know

- Arrows move through the list, Enter or Tab picks and Escape closes it.
- Erasing the name from the text takes the app out of the tray.
- Give each option a different name.
