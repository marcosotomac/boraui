# Empty State

What goes here, and how to start.

- **Use it when:** A list, table or page has nothing to show.
- **Not when:** The content is still loading.

```bash
npx shadcn@latest add marcosotomac/boraui/empty-state
```

```tsx
import { EmptyState } from "@/components/boraui/empty-state";

<EmptyState title="No projects yet" description="Projects keep chats and files together." action={<Button>Create a project</Button>} />
```

## Props

- `title: string` What is missing, in plain words: "No invoices yet".
- `description?: ReactNode` What will show up here, or how to get results.
- `action?: ReactNode` One clear next step.
- `icon?: ReactNode` A line icon, optional.
