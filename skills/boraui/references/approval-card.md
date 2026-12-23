# Approval Card

Asks a person before an agent acts, and recovers when the answer can't be saved.

- **Use it when:** An agent is about to spend, send, publish, change or delete something.
- **Not when:** The action is harmless or easy to undo: do it, then offer Undo. For several at once use Approval Inbox or Decision Deck.

```bash
npx shadcn@latest add marcosotomac/boraui/approval-card
```

```tsx
import { ApprovalCard } from "@/components/boraui/approval-card";

<ApprovalCard
  title="Deploy to production?"
  description="Visitors see the new version right away."
  details={[{ label: "Branch", value: "main" }]}
  approveLabel="Deploy"
  onApprove={({ remember }) => approve(run.id, { remember })}
  onDeny={() => deny(run.id)}
/>
```

## Props

- `title: string` The action as a question: "Deploy to production?"
- `description?: ReactNode` What happens after approving, including what can't be undone.
- `details?: { label: string; value: ReactNode }[]` Facts needed to decide: target, amount, recipient.
- `approveLabel?: string` Name the action: "Deploy", "Send email".
- `denyLabel?: string`
- `rememberLabel?: string` Adds a checkbox. Its value reaches onApprove as remember.
- `destructive?: boolean` Red approve button, for actions that delete or can't be undone.
- `status?: ApprovalStatus` Controls the card from outside. Leave it out to let the card track the answer.
- `onApprove: (options: { remember: boolean }) => void | Promise<void>` Return a promise: the card waits for it, and offers another try if it rejects.
- `onDeny: () => void | Promise<void>`

## Types

```ts
export type ApprovalStatus = "pending" | "approved" | "denied" | "expired";
```

## Good to know

- A double click sends one answer. If the promise rejects, the card offers another try.
- After an answer, focus moves to the result, which is announced.
- The card is only the interface. Enforce the permission on the server.
