"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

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

export type DataTableProps<Row> = {
  /** Accessible name of the table. */
  label: string;
  columns: Column<Row>[];
  rows: Row[];
  rowId: (row: Row) => string;
  /** Shows placeholder rows on the first load. Rows already there stay visible. */
  loading?: boolean;
  /** Replaces the rows with this message. */
  error?: string;
  onRetry?: () => void;
  /** Shown when there are no rows. */
  empty?: ReactNode;
  defaultSort?: { key: string; direction: "asc" | "desc" };
  /** Pass both to add checkboxes. */
  selected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  /** Names a row for its checkbox. The first column by default. */
  rowLabel?: (row: Row) => string;
  className?: string;
};

export function DataTable<Row>({ label, columns, rows, rowId, loading = false, error, onRetry, empty = "Nothing here yet.", defaultSort, selected, onSelectedChange, rowLabel, className }: DataTableProps<Row>) {
  const [sort, setSort] = useState(defaultSort);
  const sorted = useMemo(() => {
    const column = columns.find((item) => item.key === sort?.key);
    if (!column || !sort) return rows;
    const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
    return [...rows].sort((a, b) => {
      const x = column.value(a);
      const y = column.value(b);
      if (x == null || y == null) return x == null ? (y == null ? 0 : 1) : -1; // missing values always go last
      const order = typeof x === "number" && typeof y === "number" ? x - y : collator.compare(String(x), String(y));
      return sort.direction === "asc" ? order : -order;
    });
  }, [rows, columns, sort]);

  const selectable = Boolean(selected && onSelectedChange);
  const chosen = new Set(selected);
  const ids = rows.map(rowId);
  const count = ids.filter((id) => chosen.has(id)).length;
  const all = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (all.current) all.current.indeterminate = count > 0 && count < ids.length;
  });
  const span = columns.length + (selectable ? 1 : 0);
  const skeleton = loading && rows.length === 0 && !error;

  return (
    <>
      <style href="bora-data-table" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-table ${className}` : "bora-table"} tabIndex={0} role="group" aria-label={label}>
        <table aria-label={label} aria-busy={loading || undefined}>
          <thead>
            <tr>
              {selectable && (
                <th className="bora-table__check">
                  <label>
                    <input ref={all} type="checkbox" aria-label="Select all" checked={ids.length > 0 && count === ids.length} disabled={!ids.length} onChange={(event) => {
                      const outside = selected!.filter((id) => !ids.includes(id));
                      onSelectedChange!(event.target.checked ? [...outside, ...ids] : outside);
                    }} />
                  </label>
                </th>
              )}
              {columns.map((column) => {
                const direction = sort?.key === column.key ? sort.direction : undefined;
                return (
                  <th key={column.key} scope="col" data-align={column.align} aria-sort={direction ? (direction === "asc" ? "ascending" : "descending") : undefined}>
                    {column.sortable ? (
                      <button type="button" data-direction={direction} onClick={() => setSort({ key: column.key, direction: direction === "asc" ? "desc" : "asc" })}>
                        {column.header}
                        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 13.2c-1.5-3 1.3-5.5 0-10M3.6 7.6C6.2 7 7.6 5.8 8 3.2c.4 2.6 1.8 3.8 4.4 4.4" /></svg>
                      </button>
                    ) : column.header}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {error ? (
              <tr><td colSpan={span} className="bora-table__message">
                <p role="alert">{error}</p>
                {onRetry && <button type="button" onClick={onRetry}>Try again</button>}
              </td></tr>
            ) : skeleton ? (
              Array.from({ length: 5 }, (_, row) => (
                <tr key={row} aria-hidden="true">
                  {Array.from({ length: span }, (_, cell) => <td key={cell}><i style={{ width: `${55 + ((row * 17 + cell * 29) % 40)}%` }} /></td>)}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr><td colSpan={span} className="bora-table__message">{empty}</td></tr>
            ) : (
              sorted.map((row) => {
                const id = rowId(row);
                return (
                  <tr key={id} data-selected={chosen.has(id) || undefined}>
                    {selectable && (
                      <td className="bora-table__check">
                        <label>
                          <input type="checkbox" checked={chosen.has(id)} aria-label={`Select ${rowLabel?.(row) ?? columns[0]?.value(row) ?? id}`} onChange={(event) => onSelectedChange!(event.target.checked ? [...selected!, id] : selected!.filter((other) => other !== id))} />
                        </label>
                      </td>
                    )}
                    {columns.map((column) => <td key={column.key} data-align={column.align}>{column.render ? column.render(row) : (column.value(row) ?? "—")}</td>)}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        <span className="bora-table__sr" role="status">{skeleton ? "Loading" : ""}</span>
      </div>
    </>
  );
}

const css = `
.bora-table {
  /* bora tokens: set the --bora-* variables once to theme every component */
  --_ink: var(--bora-ink, #18181b);
  --_muted: var(--bora-muted, #68686f);
  --_surface: var(--bora-surface, #ffffff);
  --_subtle: var(--bora-subtle, rgb(24 24 27 / 0.05));
  --_edge: var(--bora-edge, rgb(0 0 0 / 0.07));
  --_line: var(--bora-line, #8c8c94);
  --_primary: var(--bora-primary, #18181b);
  --_on-primary: var(--bora-on-primary, #fafafa);
  --_focus: var(--bora-focus, #0e7490);
  --_danger: var(--bora-danger, #b42318);
  --_success: var(--bora-success, #18794e);
  --_warning: var(--bora-warning, #8a5a00);
  --_info: var(--bora-info, #1d5fae);
  --_chart: var(--bora-chart, #257de0);
  --_radius: var(--bora-radius, 10px);
  --_radius-card: var(--bora-radius-card, 18px);
  --_ease: cubic-bezier(0.22, 1, 0.36, 1);
  --_shadow: 0 0 0 1px var(--_edge), 0 1px 2px rgb(0 0 0 / 0.03), 0 10px 28px -14px rgb(0 0 0 / 0.1);
  --_shadow-float: 0 0 0 1px var(--_edge), 0 4px 12px -2px rgb(0 0 0 / 0.06), 0 24px 48px -12px rgb(0 0 0 / 0.18);
}
:where(.dark, [data-theme="dark"]) .bora-table {
  --_ink: var(--bora-ink, #f1f1f3);
  --_muted: var(--bora-muted, #a0a0a8);
  --_surface: var(--bora-surface, #1b1b1e);
  --_subtle: var(--bora-subtle, rgb(255 255 255 / 0.07));
  --_edge: var(--bora-edge, rgb(255 255 255 / 0.08));
  --_line: var(--bora-line, #74747d);
  --_primary: var(--bora-primary, #f1f1f3);
  --_on-primary: var(--bora-on-primary, #18181b);
  --_focus: var(--bora-focus, #22b8d6);
  --_danger: var(--bora-danger, #ff9385);
  --_success: var(--bora-success, #5fcf9a);
  --_warning: var(--bora-warning, #e8b44a);
  --_info: var(--bora-info, #7db8f7);
  --_chart: var(--bora-chart, #338ced);
  --_shadow: 0 0 0 1px var(--_edge), inset 0 1px 0 rgb(255 255 255 / 0.03), 0 10px 28px -14px rgb(0 0 0 / 0.5);
  --_shadow-float: 0 0 0 1px var(--_edge), inset 0 1px 0 rgb(255 255 255 / 0.04), 0 24px 48px -12px rgb(0 0 0 / 0.7);
}
.bora-table { position: relative; box-sizing: border-box; width: 100%; min-width: 0; overflow: auto; border-radius: var(--_radius-card); background: var(--_surface); color: var(--_ink); box-shadow: var(--_shadow); font-size: 13px; line-height: 20px; }
.bora-table:focus-visible { outline: 2px solid var(--_focus); outline-offset: 2px; }
.bora-table table { width: 100%; border-spacing: 0; }
.bora-table th, .bora-table td { height: 40px; padding: 0 14px; border-bottom: 1px solid var(--_edge); text-align: start; white-space: nowrap; }
.bora-table tbody tr:last-child td { border-bottom: 0; }
.bora-table thead th { position: sticky; top: 0; z-index: 1; height: 36px; background: var(--_surface); color: var(--_muted); font-size: 12px; font-weight: 500; }
.bora-table [data-align="end"] { font-variant-numeric: tabular-nums; text-align: end; }
.bora-table th button { display: inline-flex; align-items: center; gap: 2px; height: 28px; margin: 0 -6px; padding: 0 6px; border: 0; border-radius: 6px; background: none; color: inherit; font: inherit; cursor: pointer; }
.bora-table th[data-align="end"] button { flex-direction: row-reverse; }
.bora-table th button[data-direction] { color: var(--_ink); }
.bora-table th svg { width: 14px; height: 14px; opacity: 0; transition: opacity 150ms, transform 200ms var(--_ease); }
.bora-table th button[data-direction] svg { opacity: 1; }
.bora-table th button[data-direction="desc"] svg { transform: rotate(180deg); }
.bora-table button:focus-visible, .bora-table input:focus-visible { outline: 2px solid var(--_focus); outline-offset: 1px; }
.bora-table .bora-table__check { width: 1%; padding: 0; }
.bora-table__check label { display: grid; place-items: center; width: 40px; height: 36px; margin-inline-end: -10px; cursor: pointer; }
.bora-table__check input { width: 16px; height: 16px; margin: 0; accent-color: var(--_primary); cursor: inherit; }
.bora-table tr[data-selected] td { background: var(--_subtle); }
.bora-table td i { display: block; height: 10px; border-radius: 5px; background: var(--_subtle); animation: bora-table-pulse 1.4s ease-in-out infinite alternate; }
.bora-table tr[aria-hidden] { opacity: 0; animation: bora-table-in 200ms 200ms forwards; } /* a fast load shows no placeholder */
.bora-table td.bora-table__message { padding: 32px 16px; color: var(--_muted); text-align: center; white-space: normal; }
.bora-table__message p { margin: 0 0 8px; }
.bora-table__message > button { min-height: 32px; margin: 0; padding: 0 12px; border: 0; border-radius: var(--_radius); background: var(--_subtle); color: var(--_ink); font: inherit; font-weight: 500; cursor: pointer; }
.bora-table__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (hover: hover) {
  .bora-table th button:hover { color: var(--_ink); }
  .bora-table th button:hover svg { opacity: 1; }
}
@media (pointer: coarse) { .bora-table td, .bora-table__check label { height: 44px; } }
@keyframes bora-table-pulse { to { opacity: 0.5; } }
@keyframes bora-table-in { to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .bora-table td i { animation: none; } }
`;
