# Status Page

How every service is doing, as weather. A flat line is a calm day and a gust is a bad one.

- **Use it when:** People need to know whether a problem is yours or theirs.
- **Not when:** You want to watch your own agents. Use Mission Screen.

```bash
npx shadcn@latest add marcosotomac/boraui/status-page
```

```tsx
import { StatusPage } from "@/components/boraui/status-page";

<StatusPage
  services={[{ name: "Agents", state: "calm", days: minutesOfTrouble }]}
  today="2026-12-22"
  incidents={incidents}
/>
```

## Props

- `header?: ReactNode` A Site Header.
- `title?: string` Defaults to how the services are.
- `description?: ReactNode`
- `services: StatusService[]`
- `today: string` The last day of the record: "2026-12-22".
- `incidents: StatusIncident[]`
- `action?: ReactNode` A way to hear about the next problem.
- `locale?: string` Set it explicitly so the server and the browser agree.
- `footer?: ReactNode`

## Types

```ts
export type StatusService = {
  name: string;
  logo?: ReactNode;
  /** How it is right now. */
  state: "calm" | "slow" | "down";
  /** Minutes of trouble on each day, oldest first. Every service covers the same days. */
  days: number[];
};

export type StatusIncident = {
  id: string;
  title: string;
  /** "December 9" */
  date: string;
  /** How long it lasted, or nothing while it goes on. */
  lasted?: string;
  /** Newest first. */
  updates: { time: string; text: string }[];
};
```

## Good to know

- It contains the h1 of the page.
- One slider looks back over every service at once, and says in words what happened that day.
- Host it apart from your app, so it stays up when the app doesn’t.
