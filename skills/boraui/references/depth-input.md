# Depth Input

A question, and how deep the agent should go for the answer. The line sinks with it.

- **Use it when:** A longer answer costs time or money, and the person should choose.
- **Not when:** The agent decides on its own how long to think.

```bash
npx shadcn@latest add marcosotomac/boraui/depth-input
```

```tsx
import { DepthInput } from "@/components/boraui/depth-input";

<DepthInput
  depths={[
    { id: "quick", name: "Quick", hint: "A few seconds" },
    { id: "deep", name: "Deep", hint: "10 min, about $0.40" },
  ]}
  value={depth}
  onChange={setDepth}
  onSend={({ text, depth }) => ask(text, depth)}
/>
```

## Props

- `depths: { id: string; name: string; hint: string }[]` From the quickest to the most careful. Three or four work best.
- `value: string` The depth in use.
- `onChange: (id: string) => void`
- `onSend: (message: { text: string; depth: string }) => void | Promise<void>` Return a promise: if it rejects, the text comes back.
- `busy?: boolean` The answer is on its way, so sending waits.
- `placeholder?: string`
- `label?: string` Accessible name of the field.

## Good to know

- The depths are real radio buttons, so the arrows change them.
- Say in each hint what it costs, in time or in money.
