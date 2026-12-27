# Status Bar

How a service has been, day by day. The bars rise under the pointer like grass, and the bad days are already marked.

- **Use it when:** People want to know if they can trust a service.
- **Not when:** You need the whole page. Use Status Page.

```bash
npx shadcn@latest add marcosotomac/boraui/status-bar
```

```tsx
import { StatusBar } from "@/components/boraui/status-bar";

<StatusBar name="Payments" mark={<AppLogo app="stripe" label={null} />} periods={[{ label: "Dec 25", state: "up" }, { label: "Dec 26", state: "slow", note: "Pages took 4 seconds" }]} />
```

## Props

- `name: string` The service: "API".
- `periods: StatusPeriod[]` Oldest first. The last one is now.
- `mark?: ReactNode` The logo of the service.

## Types

```ts
export type StatusPeriod = {
  /** When: "Aug 21". */
  label: string;
  state: "up" | "slow" | "down" | "none";
  /** What happened, in a few words. */
  note?: string;
};
```

## Good to know

- Bad days are also shorter, so color is never the only signal.
