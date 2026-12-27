# Plane Slide

Push the paper plane down the runway and it takes off with what you send.

- **Use it when:** Something that can’t be taken back and deserves a gesture, such as a payment or a mass email.
- **Not when:** It happens many times a day. Use Button.

```bash
npx shadcn@latest add marcosotomac/boraui/plane-slide
```

```tsx
import { PlaneSlide } from "@/components/boraui/plane-slide";

<PlaneSlide label="Slide to send $240" doneLabel="On its way" onSend={pay} />
```

## Props

- `label?: string` What sliding does.
- `doneLabel?: string` Shown once it has left.
- `onSend: () => void | Promise<void>` Runs when the plane reaches the end. A failed promise brings it back.
- `resetAfter?: number` Milliseconds until it can be used again. Without it, it stays sent.
- `disabled?: boolean`

## Good to know

- The arrows push it too, and End sends it.
- If onSend fails, the plane comes back and says so.
- Wait for the real answer in onSend, so Sent is always true.
