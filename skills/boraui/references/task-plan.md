# Task Plan

The steps an agent intends to take, and how far it got.

- **Use it when:** The work has several steps worth following.
- **Not when:** There is one step. Use Tool Call.

```bash
npx shadcn@latest add marcosotomac/boraui/task-plan
```

```tsx
import { TaskPlan } from "@/components/boraui/task-plan";

<TaskPlan
  tasks={[
    { id: "1", title: "Read the current page", status: "success" },
    { id: "2", title: "Draft three headlines", status: "running" },
    { id: "3", title: "Publish", status: "queued" },
  ]}
/>
```

## Props

- `title?: string`
- `tasks: { id: string; title: string; status: Status; note?: ReactNode }[]` Keep each id stable while the plan changes.

## Types

```ts
// from "@/components/boraui/status-icon"
export type Status = "queued" | "running" | "waiting" | "success" | "error" | "skipped";
```
