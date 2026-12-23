# Tool Input

A question with the tools it may use in plain sight. Each one opens its name when you turn it on.

- **Use it when:** The person decides, on each message, if the agent can search or run code.
- **Not when:** The tools never change. Use Composer.

```bash
npx shadcn@latest add marcosotomac/boraui/tool-input
```

```tsx
import { ToolInput } from "@/components/boraui/tool-input";

<ToolInput
  tools={[{ id: "web", label: "Search", icon: <AgentIcon name="retrieve" size={18} /> }]}
  active={active}
  onActiveChange={setActive}
  models={{ options: models, value: model, onChange: setModel }}
  onSend={({ text, tools }) => ask(text, tools)}
/>
```

## Props

- `tools: { id: string; label: string; icon: ReactNode }[]` What the agent may use for this question. Each one is a switch.
- `active: string[]` The tools that are on.
- `onActiveChange: (active: string[]) => void`
- `models?: { options: { id: string; name: string; description?: string; logo?: ReactNode }[]; value: string; onChange: (id: string) => void }` The model picker. Hidden without it.
- `onSend: (message: { text: string; tools: string[] }) => void | Promise<void>` Return a promise: if it rejects, the text comes back.
- `busy?: boolean` The answer is on its way, so sending waits.
- `placeholder?: string`
- `label?: string` Accessible name of the field.

## Good to know

- Every tool is a real toggle button, with its name for screen readers even when only the icon shows.
- Enter sends and Shift Enter adds a line. A failed send gives the text back.
