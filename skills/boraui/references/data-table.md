# Data Table

Rows you can sort and select, with loading, empty and error built in.

- **Use it when:** People compare many things with the same fields.
- **Not when:** There are thousands of rows. Page them on the server.

```bash
npx shadcn@latest add marcosotomac/boraui/data-table
```

```tsx
import { DataTable } from "@/components/boraui/data-table";

<DataTable
  label="Runs"
  rows={runs}
  rowId={(run) => run.id}
  columns={[
    { key: "name", header: "Run", value: (run) => run.name, sortable: true },
    { key: "cost", header: "Cost", value: (run) => run.cost, align: "end", sortable: true },
  ]}
/>
```

## Props

- `label: string` Accessible name of the table.
- `columns: Column<Row>[]`
- `rows: Row[]`
- `rowId: (row: Row) => string`
- `loading?: boolean` Shows placeholder rows on the first load. Rows already there stay visible.
- `error?: string` Replaces the rows with this message.
- `onRetry?: () => void`
- `empty?: ReactNode` Shown when there are no rows.
- `defaultSort?: { key: string; direction: "asc" | "desc" }`
- `selected?: string[]` Pass both to add checkboxes.
- `onSelectedChange?: (ids: string[]) => void`
- `rowLabel?: (row: Row) => string` Names a row for its checkbox. The first column by default.

## Types

```ts
export type Column<Row> = {
  key: string;
  header: string;
  /** The value used for sorting, and shown when there is no render. */
  value: (row: Row) => string | number | null | undefined;
  render?: (row: Row) => ReactNode;
  /** Use end for numbers. */
  align?: "start" | "end";
  sortable?: boolean;
};
```

## Good to know

- Sorting happens in the browser, on the rows you pass.
