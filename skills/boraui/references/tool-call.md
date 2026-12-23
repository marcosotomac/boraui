# Tool Call

One agent tool call in one line, with a live timer, input and output on demand, and retry.

- **Use it when:** An agent runs a tool and people should be able to follow or inspect it.
- **Not when:** The agent needs permission first. Use Approval Card, then show the call.

```bash
npx shadcn@latest add marcosotomac/boraui/tool-call
```

```tsx
import { ToolCall } from "@/components/boraui/tool-call";

<ToolCall
  title="Search the docs"
  summary="12 results"
  status="success"
  durationMs={840}
  input={{ query: "refund policy" }}
  output={results}
/>
```

## Props

- `title: string` What the tool does, in plain words: "Search the docs".
- `status: ToolCallStatus`
- `summary?: ReactNode` Short detail beside the title: a path, a query, a result count.
- `startedAt?: number` Epoch ms. Shows a live timer while the call runs.
- `durationMs?: number` Final duration in ms, shown once the call ends.
- `input?: unknown` Arguments sent. Strings are shown as is, anything else as JSON.
- `output?: unknown`
- `error?: string` Why it failed. Stays visible even when the row is closed.
- `onRetry?: () => void` Adds a Retry button when the call failed.
- `defaultOpen?: boolean`

## Types

```ts
export type ToolCallStatus = "queued" | "running" | "success" | "error";
```

## Good to know

- Closed details can't be focused, and the live timer is hidden from screen readers.
- Remove secrets from input and output before passing them: everything is shown and can be copied.
