# Mail Screen

A mailbox somebody already went through: what needs you, what is written, what is done.

- **Use it when:** An agent reads mail before a person does.
- **Not when:** Nobody reviews the answers before they leave.

```bash
npx shadcn@latest add marcosotomac/boraui/mail-screen
```

```tsx
import { MailScreen } from "@/components/boraui/mail-screen";

<MailScreen
  shell={shell}
  agent="Support"
  mails={mails}
  onSend={(id, text) => reply(id, text)}
  onDone={(id) => archive(id)}
/>
```

## Props

- `shell: Omit<AppShellProps, "title" | "actions" | "children" | "panel" | "panelLabel">` Everything App Shell needs except its title and content.
- `agent: string` The agent that reads the mail first.
- `mails: Mail[]`
- `onSend: (id: string, text: string) => void | Promise<void>` Reject to keep the message where it was.
- `onDone: (id: string) => void` Marks a message as handled without answering.

## Types

```ts
// from "@/components/boraui/app-shell"
export type AppShellProps = {
  workspace: { name: string; logo?: ReactNode };
  /** The main places of the app. */
  nav: ShellItem[];
  /** More places under a title: agents, projects, recent chats. */
  groups?: { label: string; items: ShellItem[] }[];
  /** The id of the open place. */
  current: string;
  onNavigate: (id: string) => void;
  /** Shows the search button. Open a Command Menu here. */
  onSearch?: () => void;
  /** The person, at the bottom of the sidebar. */
  account?: ReactNode;
  /** Title of the open place. */
  title: ReactNode;
  /** Buttons on the right of the title. */
  actions?: ReactNode;
  children: ReactNode;
  /** A second sheet on the right. It moves under the page when there is no room. */
  panel?: ReactNode;
  /** Starts with a narrow sidebar, for pages that need the room. */
  defaultSlim?: boolean;
  /** Accessible name of the panel. */
  panelLabel?: string;
  className?: string;
};

// from "@/components/boraui/app-shell"
export type ShellItem = {
  id: string;
  label: string;
  /** 18 pixels wide. */
  icon?: ReactNode;
  /** The name of an agent, to show its creature instead of an icon. */
  agent?: string;
  status?: Status;
  /** How many things wait inside. */
  count?: number;
};

// from "@/components/boraui/status-icon"
export type Status = "queued" | "running" | "waiting" | "success" | "error" | "skipped";

export type Mail = {
  id: string;
  from: string;
  address: string;
  subject: string;
  time: string;
  /** Paragraphs. */
  body: string[];
  /** The mailbox it arrived in. */
  app: AppName;
  /** "you": only a person can answer. "ready": a reply is written. "done": the agent took care of it. */
  state: "you" | "ready" | "done";
  /** What the agent understood or did, continuing its name: "found the invoice in Stripe". */
  note: string;
  /** Replies to choose from, such as Short and Warm. */
  drafts?: { label: string; text: string }[];
};

// from "@/components/boraui/app-logo"
export type AppName = "facebook" | "odoo" | "sap" | "instagram" | "tiktok" | "youtube" | "x" | "linkedin" | "gmail" | "outlook" | "google-calendar" | "google-drive" | "google-sheets" | "slack" | "teams" | "excel" | "onedrive" | "notion" | "github" | "linear" | "figma" | "stripe" | "salesforce" | "shopify" | "asana" | "zoom" | "dropbox" | "discord" | "whatsapp" | "trello";
```

## Good to know

- If onSend rejects, the message and its text stay open.
- The note continues the agent's name: "Support found the invoice in Stripe."
