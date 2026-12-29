# Safe Dial

For what should never happen by accident. Turn the dial to each number and let it rest: you feel every notch, hear the bolts, and the door opens.

- **Use it when:** Something can’t be undone, and rushing is the danger.
- **Not when:** People do it every day. Use Hold Button.

```bash
npx shadcn@latest add marcosotomac/boraui/safe-dial
```

```tsx
import { SafeDial } from "@/components/boraui/safe-dial";

<SafeDial title="Delete the production database" combination={[24, 71, 8]} onOpen={remove}>
  <strong>It is gone</strong>
</SafeDial>
```

## Props

- `combination: number[]` The numbers to stop at, from 0 to 99.
- `title: string` What it protects, in a few words.
- `onOpen: () => void | Promise<void>` Runs when it opens. Reject and the door closes again.
- `children?: ReactNode` What is behind the door.
- `onClose?: () => void` People close it from inside.
- `sound?: boolean`

## Good to know

- The combination is in plain sight. It slows people down, it doesn’t keep anyone out.
- The arrows turn it one notch, and Page Up and Page Down ten.
- Reject in onOpen and the door stays shut, with your reason.
