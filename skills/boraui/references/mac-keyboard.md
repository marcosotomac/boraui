# Mac Keyboard

The keyboard of a laptop, key by key. It goes down with yours, lights up under your fingers and sounds like one.

- **Use it when:** Teaching shortcuts, a typing game, or a field that deserves a stage.
- **Not when:** People need to type on a phone. They already have a keyboard.

```bash
npx shadcn@latest add marcosotomac/boraui/mac-keyboard
```

```tsx
import { MacKeyboard } from "@/components/boraui/mac-keyboard";

<MacKeyboard onKey={(key) => setText((now) => now + key)} />
```

## Props

- `onKey?: (key: string) => void` Called with every key, like "a", "A", "Enter" or "Backspace".
- `live?: boolean` The keys also go down with the real keyboard.
- `sound?: boolean` Every key sounds a little different.
- `finish?: "midnight" | "silver"`
- `backlit?: boolean` Light under the keys. It wakes up around the one you press.

## Good to know

- It is a picture for screen readers: give people a real field to type in.
- It only sounds while someone types in a field or presses its keys.
- On narrow screens only the letters stay, at a size thumbs can hit.
- Caps Lock lights up when yours is on.
