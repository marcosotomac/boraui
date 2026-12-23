# Sign In

Email and password, with errors that say how to go on.

- **Use it when:** The app has its own accounts.
- **Not when:** Your auth provider ships its own page.

```bash
npx shadcn@latest add marcosotomac/boraui/sign-in
```

```tsx
import { SignIn } from "@/components/boraui/sign-in";

<SignIn
  forgotPasswordUrl="/reset"
  onSubmit={async (values) => {
    const result = await signIn(values);
    if (!result.ok) return "The email or password is wrong.";
  }}
/>
```

## Props

- `title?: string`
- `onSubmit: (values: { email: string; password: string }) => Promise<string | void>` Resolve with a message to show an error, or with nothing when it worked.
- `providers?: ReactNode` Other ways to sign in, above the form.
- `forgotPasswordUrl?: string`
- `footer?: ReactNode` For example a link to create an account.

## Good to know

- Password managers and pasting work.
- Never tell whether the email exists.
