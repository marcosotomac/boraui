# Waitlist Page

Early access to a product. Everyone who waits is a lit window, and joining turns on yours.

- **Use it when:** The product isn’t open yet and you want to write to people when it is.
- **Not when:** They can already sign up. Use Launch Page.

```bash
npx shadcn@latest add marcosotomac/boraui/waitlist-page
```

```tsx
import { WaitlistPage } from "@/components/boraui/waitlist-page";

<WaitlistPage
  brand={<Logo />}
  title="The night desk for small teams"
  text="Faro answers your customers while you sleep."
  count={1247}
  onJoin={async (email) => (await join(email)).place}
/>
```

## Props

- `brand: ReactNode` The name and the logo of the product.
- `title: string`
- `text: string`
- `count: number` People already waiting.
- `onJoin: (email: string) => void | number | Promise<void | number>` Saves the email and returns the place in the line, if you know it. Reject to let them try again.
- `actions?: ReactNode` Links in the corner.

## Good to know

- It contains the h1 of the page.
- Return the place in the line from onJoin, or it uses the next number.
- Windows light up near the pointer. The city stands still with reduced motion.
