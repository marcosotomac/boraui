# Sign In Sheet

Signing in without leaving the page. One sheet that grows and shrinks with each step, takes the code as you type it, and goes away with a push.

- **Use it when:** People can look around first and sign in when they need to.
- **Not when:** The app shows nothing without an account. Use Sign In Page.

```bash
npx shadcn@latest add marcosotomac/boraui/sign-in-sheet
```

```tsx
import { SignInSheet } from "@/components/boraui/sign-in-sheet";

<SignInSheet
  open={open}
  onOpenChange={setOpen}
  providers={[{ id: "github", name: "GitHub", logo: <AppLogo app="github" label={null} /> }]}
  onProvider={goTo}
  onEmail={sendCode}
  onCode={checkCode}
/>
```

## Props

- `open: boolean`
- `onOpenChange: (open: boolean) => void`
- `title?: string`
- `logo?: ReactNode`
- `providers?: { id: string; name: string; logo: ReactNode }[]` The accounts people already have. The first ones get more room.
- `onProvider?: (id: string) => void | Promise<void>`
- `onPasskey?: () => void | Promise<void>` Leave it out to hide the passkey.
- `onEmail: (email: string) => void | Promise<void>` Sends the code.
- `onCode: (code: string, email: string) => void | Promise<void>` Checks it. Reject with a reason to let them try again.
- `digits?: number` How many figures the code has.
- `terms?: ReactNode`
- `sound?: boolean`

## Good to know

- The code fills in from the message on phones that can, and from a paste anywhere.
- Reject in onCode with a reason and the figures shake and clear.
- Leave onPasskey out if you don’t have them.
