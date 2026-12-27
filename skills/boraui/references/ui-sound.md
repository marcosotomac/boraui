# UI Sound

More than sixty small sounds for what happens on screen. They are made in the browser, so there are no files to load.

- **Use it when:** A sound confirms something people did or something that needs them.
- **Not when:** It would play often without anyone asking.

```bash
npx shadcn@latest add marcosotomac/boraui/ui-sound
```

```tsx
import { UiSound, playSound } from "@/components/boraui/ui-sound";

<UiSound press="send">
  <Button onClick={send}>Send</Button>
</UiSound>

// Or from your code
playSound("agent-done", { volume: 0.5 });
```

## Props

- `children: ReactNode` What makes the sound: a button, a card or a whole list.
- `press?: SoundName` Played when it is pressed, also with the keyboard.
- `hover?: SoundName` Played when the mouse comes in. Browsers only allow it after the first press on the page.
- `volume?: number` From 0 to 1.

## Types

```ts
export type SoundName = "agent-wake" | "agent-think" | "agent-tool" | "agent-handoff" | "agent-ask" | "agent-done" | "agent-stop" | "approve" | "decline" | "tap" | "tap-soft" | "tap-glass" | "tap-stone" | "tap-steel" | "brush" | "tick" | "switch-on" | "switch-off" | "check" | "uncheck" | "notch" | "limit" | "lock" | "send" | "receive" | "type" | "type-space" | "type-enter" | "mention" | "voice-open" | "voice-close" | "key-down" | "key-up" | "key-space" | "key-return" | "mouse-down" | "mouse-up" | "notice" | "bell" | "success" | "warning" | "error" | "offline" | "online" | "gust" | "breeze-out" | "kite-up" | "sail" | "sand" | "chimes" | "page" | "fold" | "tear" | "stamp" | "envelope" | "pick-up" | "put-down" | "snap" | "open" | "close" | "bubble" | "delete" | "undo" | "coin" | "paid" | "count" | "receipt";
```

## Good to know

- Browsers stay silent until the first press on the page.
- Give people a switch with muteSounds. It remembers the choice.
- A sound is a companion. Always show the same thing on screen.
