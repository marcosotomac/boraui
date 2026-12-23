"use client";

import { useState } from "react";
import { BarChart } from "./bar-chart";
import { DataTable } from "./data-table";
import { RollingNumber } from "./rolling-number";
import { SegmentedControl } from "./segmented-control";

export type UsagePeriod = {
  id: string;
  /** Short: "7 days". */
  label: string;
  /** Spend per day or per hour, oldest first. */
  spend: { label: string; value: number }[];
  /** Spend per agent, model or team. Should add up to the chart. */
  breakdown: { name: string; runs: number; tokens: number; spend: number }[];
};

export type UsageOverviewProps = {
  periods: UsagePeriod[];
  title?: string;
  /** Header of the first table column: "Agent". */
  breakdownLabel?: string;
  currency?: string;
  /** Spending limit for the period shown. Adds what is left. */
  budget?: number;
  className?: string;
};

export function UsageOverview({ periods, title = "Usage", breakdownLabel = "Agent", currency = "USD", budget, className }: UsageOverviewProps) {
  const [id, setId] = useState(periods[0]?.id);
  const period = periods.find((item) => item.id === id) ?? periods[0];
  const money = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency }).format(value);
  const count = (value: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);
  if (!period) return null;
  const total = period.spend.reduce((sum, day) => sum + day.value, 0);
  return (
    <>
      <style href="bora-usage-overview" precedence="default">
        {css}
      </style>
      <section className={className ? `bora-usage ${className}` : "bora-usage"} aria-label={title}>
        <header>
          <h2>{title}</h2>
          {periods.length > 1 && <SegmentedControl label="Period" options={periods.map((item) => ({ value: item.id, label: item.label }))} value={period.id} onChange={setId} />}
        </header>
        <div className="bora-usage__card">
          <p className="bora-usage__label">Spend</p>
          <p className="bora-usage__total"><RollingNumber value={total} format={{ style: "currency", currency }} /></p>
          {budget !== undefined && (
            <p className="bora-usage__label" data-over={total > budget || undefined}>
              {total > budget ? `${money(total - budget)} over the ${money(budget)} budget` : `${money(budget - total)} left of ${money(budget)}`}
            </p>
          )}
          <BarChart label="Spend" data={period.spend} format={(value) => new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: value > 0 && value < 10 ? 2 : 0 }).format(value)} />
        </div>
        <DataTable
          label={`${title} by ${breakdownLabel.toLowerCase()}`}
          rows={period.breakdown}
          rowId={(row) => row.name}
          defaultSort={{ key: "spend", direction: "desc" }}
          empty="No usage in this period."
          columns={[
            { key: "name", header: breakdownLabel, value: (row) => row.name, sortable: true },
            { key: "runs", header: "Runs", value: (row) => row.runs, render: (row) => row.runs.toLocaleString("en-US"), align: "end", sortable: true },
            { key: "tokens", header: "Tokens", value: (row) => row.tokens, render: (row) => count(row.tokens), align: "end", sortable: true },
            { key: "spend", header: "Spend", value: (row) => row.spend, render: (row) => money(row.spend), align: "end", sortable: true },
          ]}
        />
      </section>
    </>
  );
}

const css = `
.bora-usage {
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
:where(.dark, [data-theme="dark"]) .bora-usage {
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
.bora-usage { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; width: 100%; min-width: 0; color: var(--_ink); font-size: 13px; line-height: 20px; }
.bora-usage header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 4px; }
.bora-usage h2 { margin: 0; font-size: 18px; font-weight: 550; line-height: 26px; letter-spacing: -0.02em; }
.bora-usage p { margin: 0; }
.bora-usage__card { min-width: 0; padding: 16px; border-radius: var(--_radius-card); background: var(--_surface); box-shadow: var(--_shadow); }
.bora-usage__label { color: var(--_muted); }
.bora-usage__label[data-over] { color: var(--_danger); }
.bora-usage__total { font-size: 30px; font-weight: 500; line-height: 38px; letter-spacing: -0.03em; }
.bora-usage__card figure { margin-top: 20px; }
`;
