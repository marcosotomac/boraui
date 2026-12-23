# Sign In Page

The team at the door. They read the email along with you and close their eyes for the password.

- **Use it when:** People sign in on a page of their own.
- **Not when:** They sign in inside another page. Use Sign In.

```bash
npx shadcn@latest add marcosotomac/boraui/sign-in-page
```

```tsx
import { SignInPage } from "@/components/boraui/sign-in-page";

<SignInPage
  brand="Acme"
  title="They kept your seat warm"
  signIn={{ onSubmit: signIn, forgotPasswordUrl: "/reset" }}
/>
```

## Props

- `brand: ReactNode`
- `title: string`
- `description?: ReactNode`
- `signIn: Omit<SignInProps, "className">` Everything the Sign In block takes.

## Types

```ts
// from "@/components/boraui/sign-in"
export type SignInProps = {
  title?: string;
  /** Resolve with a message to show an error, or with nothing when it worked. */
  onSubmit: (values: { email: string; password: string }) => Promise<string | void>;
  /** Other ways to sign in, above the form. */
  providers?: ReactNode;
  forgotPasswordUrl?: string;
  /** For example a link to create an account. */
  footer?: ReactNode;
  className?: string;
};
```

## Good to know

- It contains the h1 of the page. The form is the Sign In block, with the same errors and keyboard behavior.
- The characters never receive what people type. They only know which field has focus and how long the email is.
