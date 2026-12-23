# Settings Screen

Name, limits and permissions of an agent, with saving and deletion done right.

- **Use it when:** People configure an agent.
- **Not when:** There are one or two settings. Put them where they apply.

```bash
npx shadcn@latest add marcosotomac/boraui/settings-screen
```

```tsx
import { SettingsScreen } from "@/components/boraui/settings-screen";

<SettingsScreen
  value={{ name: "Support", dailyLimit: 25, approvals: { email: true } }}
  rules={[{ id: "email", label: "Sending email" }]}
  onSave={save}
  onDelete={remove}
/>
```

## Props

- `value: AgentSettings`
- `rules: { id: string; label: string; description?: string }[]` The actions a person can require approval for.
- `onSave: (value: AgentSettings) => void | Promise<void>` Rejecting keeps the changes on screen.
- `onDelete: () => void | Promise<void>`
- `currencySymbol?: string`

## Types

```ts
export type AgentSettings = {
  name: string;
  /** Spending limit per day, in the currency of the prefix. */
  dailyLimit: number;
  /** Actions that need a person first, by rule id. */
  approvals: Record<string, boolean>;
};
```

## Good to know

- A failed save keeps the changes on screen.
