# Pill Input

A small pill that opens when you write. What you send leaves with the wind.

- **Use it when:** A quick message in a corner, a widget or the end of a page.
- **Not when:** People write long questions with files. Use Composer.

```bash
npx shadcn@latest add marcosotomac/boraui/pill-input
```

```tsx
import { PillInput } from "@/components/boraui/pill-input";

<PillInput
  start={<AgentMark name="Support" size={26} label={null} />}
  placeholder="Write to Support"
  onSend={send}
/>
```

## Props

- `onSend: (text: string) => void | Promise<void>` Return a promise: if it rejects, the text comes back.
- `busy?: boolean` The answer is on its way, so sending waits.
- `start?: ReactNode` Before the text, for example a button to attach or an Agent Mark.
- `placeholder?: string`
- `label?: string` Accessible name of the field.

## Good to know

- The text flies above the pill, so leave about 100 pixels free there.
- With reduced motion the message simply leaves.
- A failed send gives the text back.
