# Changelog Page

What changed, told by who shipped it, with a bookmark where the reader left off.

- **Use it when:** People come back to see what is new.
- **Not when:** It is one announcement. Use a toast or a post.

```bash
npx shadcn@latest add marcosotomac/boraui/changelog-page
```

```tsx
import { ChangelogPage } from "@/components/boraui/changelog-page";

<ChangelogPage title="New in Acme" releases={releases} lastSeenId={visitor.lastRelease} />
```

## Props

- `header?: ReactNode` A Site Header.
- `title: string`
- `description?: ReactNode`
- `releases: Release[]` Newest first.
- `lastSeenId?: string` The newest release this person has already seen. Leaves a bookmark there.
- `action?: ReactNode` A way to hear about the next one.
- `locale?: string` Set it explicitly so the server and the browser agree.
- `footer?: ReactNode`

## Types

```ts
export type Release = {
  id: string;
  /** Day it came out: "2026-12-18". */
  date: string;
  version?: string;
  title: string;
  text: ReactNode;
  /** Who shipped it. Gives the entry its character. */
  agent: string;
  /** The change itself, working. */
  demo?: ReactNode;
  changes: ReleaseChange[];
};

export type ReleaseChange = {
  kind: "new" | "better" | "fixed";
  text: ReactNode;
  /** The logo of the app it concerns. */
  logo?: ReactNode;
};
```

## Good to know

- It contains the h1 of the page.
- Save the id of the first release when someone visits, and pass it as lastSeenId the next time.
- Put a working piece of the change in demo, not a picture of it.
