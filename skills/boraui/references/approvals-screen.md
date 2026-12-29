# Approvals Screen

Human-in-the-loop operations screen with live approval queue, decision history and guardrail rules.

- **Use it when:** A team manages sign-offs across multiple agents and tunes what needs approval.
- **Not when:** There is only an inbox with no history or policy rules. Use Approval Inbox.

```bash
npx shadcn@latest add marcosotomac/boraui/approvals-screen
```

```tsx
import { ApprovalsScreen } from "@/components/boraui/approvals-screen";

<ApprovalsScreen
  requests={requests}
  history={history}
  rules={rules}
  onApprove={approve}
  onDeny={deny}
  onToggleRule={toggleRule}
/>
```

## Props

- `title?: string` Heading for the approvals workspace.
- `requests: ApprovalRequest[]` Live pending approval requests.
- `history?: ApprovalHistoryItem[]` Past decisions shown in the history tab.
- `rules?: GuardrailRule[]` Policy toggles shown in the rules tab.
- `onApprove: (id: string) => void | Promise<void>`
- `onDeny: (id: string) => void | Promise<void>`
- `onToggleRule?: (id: string, enabled: boolean) => void | Promise<void>` Called when a guardrail toggle changes. Rejecting reverts the toggle and shows an alert.

## Types

```ts
// from "@/components/boraui/approval-inbox"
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

export type ApprovalHistoryItem = {
  id: string;
  agent: string;
  /** Connected app where the action occurred, like "stripe" or "github". */
  app?: AppName;
  action: string;
  decision: "approved" | "denied" | "expired";
  /** Who made the decision, like "Ana". */
  reviewer?: string;
  /** Relative or formatted timestamp. */
  time: string;
};

// from "@/components/boraui/app-logo"
export type AppName = "facebook" | "odoo" | "sap" | "instagram" | "tiktok" | "youtube" | "x" | "linkedin" | "gmail" | "outlook" | "google-calendar" | "google-drive" | "google-sheets" | "slack" | "teams" | "excel" | "onedrive" | "notion" | "github" | "linear" | "figma" | "stripe" | "salesforce" | "shopify" | "asana" | "zoom" | "dropbox" | "discord" | "whatsapp" | "trello";

export type GuardrailRule = {
  id: string;
  /** Connected app governed by this guardrail rule. */
  app?: AppName;
  label: string;
  description?: string;
  enabled: boolean;
};
```

## Good to know

- Separates pending actions, searchable decision history and guardrail switches cleanly.
