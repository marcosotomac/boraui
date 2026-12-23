# Approval Inbox

Everything waiting for a person, answered one after another.

- **Use it when:** Several agents ask for permission.
- **Not when:** The request belongs to one chat. Use Approval Card there.

```bash
npx shadcn@latest add marcosotomac/boraui/approval-inbox
```

```tsx
import { ApprovalInbox } from "@/components/boraui/approval-inbox";

<ApprovalInbox requests={requests} onApprove={approve} onDeny={deny} />
```

## Props

- `requests: ApprovalRequest[]` Oldest first. Remove a request once it is answered.
- `onApprove: (id: string) => void | Promise<void>`
- `onDeny: (id: string) => void | Promise<void>`
- `label?: string` Accessible name of the inbox.

## Types

```ts
export type ApprovalRequest = Pick<ApprovalCardProps, "title" | "description" | "details" | "approveLabel" | "denyLabel" | "destructive"> & {
  id: string;
  /** Which agent is asking. */
  agent: string;
  /** How long it has been waiting: "4 min". */
  waiting: string;
};

// from "@/components/boraui/approval-card"
export type ApprovalCardProps = {
  /** The action as a question: "Deploy to production?" */
  title: string;
  /** What happens after approving, including what can't be undone. */
  description?: ReactNode;
  /** Facts needed to decide: target, amount, recipient. */
  details?: { label: string; value: ReactNode }[];
  /** Name the action: "Deploy", "Send email". */
  approveLabel?: string;
  denyLabel?: string;
  /** Adds a checkbox. Its value reaches onApprove as remember. */
  rememberLabel?: string;
  /** Red approve button, for actions that delete or can't be undone. */
  destructive?: boolean;
  /** Controls the card from outside. Leave it out to let the card track the answer. */
  status?: ApprovalStatus;
  /** Return a promise: the card waits for it, and offers another try if it rejects. */
  onApprove: (options: { remember: boolean }) => void | Promise<void>;
  onDeny: () => void | Promise<void>;
  className?: string;
};

// from "@/components/boraui/approval-card"
export type ApprovalStatus = "pending" | "approved" | "denied" | "expired";
```

## Good to know

- Remove a request from the list once its promise resolves. The next one opens by itself.
