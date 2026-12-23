"use client";

import { useRef, useState } from "react";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { Switch } from "./switch";
import { TextField } from "./text-field";

export type AgentSettings = {
  name: string;
  /** Spending limit per day, in the currency of the prefix. */
  dailyLimit: number;
  /** Actions that need a person first, by rule id. */
  approvals: Record<string, boolean>;
};

export type SettingsScreenProps = {
  value: AgentSettings;
  /** The actions a person can require approval for. */
  rules: { id: string; label: string; description?: string }[];
  /** Rejecting keeps the changes on screen. */
  onSave: (value: AgentSettings) => void | Promise<void>;
  onDelete: () => void | Promise<void>;
  currencySymbol?: string;
  className?: string;
};

export function SettingsScreen({ value, rules, onSave, onDelete, currencySymbol = "$", className }: SettingsScreenProps) {
  const [name, setName] = useState(value.name);
  const [limit, setLimit] = useState(String(value.dailyLimit));
  const [approvals, setApprovals] = useState(value.approvals);
  const [saved, setSaved] = useState(value);
  const [errors, setErrors] = useState<{ name?: string; limit?: string }>({});
  const [state, setState] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const [asking, setAsking] = useState(false);
  const [deleting, setDeleting] = useState<"idle" | "busy" | "failed">("idle");
  const form = useRef<HTMLFormElement>(null);
  const dirty = name !== saved.name || limit !== String(saved.dailyLimit) || rules.some((rule) => Boolean(approvals[rule.id]) !== Boolean(saved.approvals[rule.id]));

  async function save() {
    if (state === "saving") return;
    const amount = Number(limit);
    const found = {
      name: name.trim() ? undefined : "Give the agent a name.",
      limit: limit.trim() !== "" && Number.isFinite(amount) && amount >= 0 ? undefined : "Enter an amount, for example 25.",
    };
    setErrors(found);
    if (found.name || found.limit) {
      form.current?.querySelector<HTMLInputElement>(`[name="${found.name ? "name" : "limit"}"]`)?.focus();
      return;
    }
    const next = { name: name.trim(), dailyLimit: amount, approvals };
    setState("saving");
    try {
      await onSave(next);
      setSaved(next);
      setName(next.name);
      setLimit(String(amount));
      setState("saved");
    } catch {
      setState("failed");
    }
  }
  const edited = () => state !== "saving" && setState("idle");

  return (
    <>
      <style href="bora-settings-screen" precedence="default">
        {css}
      </style>
      <div className={className ? `bora-settings ${className}` : "bora-settings"}>
        <form ref={form} noValidate onSubmit={(event) => { event.preventDefault(); save(); }} onChange={edited}>
          <h1>Agent settings</h1>
          <section>
            <h2>General</h2>
            <TextField label="Name" name="name" autoComplete="off" value={name} error={errors.name} onChange={(event) => { setName(event.target.value); setErrors({ ...errors, name: undefined }); }} />
            <TextField label="Daily limit" name="limit" inputMode="decimal" autoComplete="off" prefix={currencySymbol} hint="The agent stops for the day when it reaches this amount." value={limit} error={errors.limit} onChange={(event) => { setLimit(event.target.value); setErrors({ ...errors, limit: undefined }); }} />
          </section>
          <section>
            <h2>Ask me before</h2>
            {rules.map((rule) => <Switch key={rule.id} label={rule.label} description={rule.description} checked={Boolean(approvals[rule.id])} onChange={(event) => setApprovals({ ...approvals, [rule.id]: event.target.checked })} />)}
          </section>
          <div className="bora-settings__save">
            <span role="status" data-failed={state === "failed" || undefined}>{state === "failed" ? "Your changes weren’t saved. Try again." : state === "saved" && !dirty ? "Saved" : dirty ? "You have unsaved changes" : ""}</span>
            <Button type="submit" disabled={!dirty && state !== "saving"} loading={state === "saving"}>Save changes</Button>
          </div>
        </form>
        <section className="bora-settings__delete">
          <div>
            <h2>Delete this agent</h2>
            <p>Its runs and settings are removed for everyone.</p>
          </div>
          <Button variant="secondary" onClick={() => { setDeleting("idle"); setAsking(true); }}>Delete…</Button>
        </section>
        <Dialog
          open={asking}
          onClose={() => deleting !== "busy" && setAsking(false)}
          title={`Delete ${saved.name}?`}
          description="Its runs and settings can’t be recovered."
          footer={
            <>
              <Button variant="ghost" disabled={deleting === "busy"} onClick={() => setAsking(false)}>Keep it</Button>
              <Button variant="danger" loading={deleting === "busy"} onClick={async () => {
                setDeleting("busy");
                try {
                  await onDelete();
                  setAsking(false);
                  setDeleting("idle");
                } catch {
                  setDeleting("failed");
                }
              }}>Delete agent</Button>
            </>
          }
        >
          {deleting === "failed" && <p role="alert" className="bora-settings__error">It wasn’t deleted. Try again.</p>}
        </Dialog>
      </div>
    </>
  );
}

const css = `
.bora-settings {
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
:where(.dark, [data-theme="dark"]) .bora-settings {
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
.bora-settings { box-sizing: border-box; width: 100%; max-width: 600px; color: var(--_ink); font-size: 13px; line-height: 20px; }
.bora-settings h1 { margin: 0 0 24px; font-size: 22px; font-weight: 500; line-height: 28px; letter-spacing: -0.025em; }
.bora-settings h2 { margin: 0; font-size: 14px; font-weight: 550; line-height: 20px; letter-spacing: -0.01em; }
.bora-settings p { margin: 0; }
.bora-settings section { display: grid; gap: 18px; margin-bottom: 12px; padding: 20px; border-radius: var(--_radius-card); background: var(--_surface); box-shadow: var(--_shadow); }
.bora-settings__save { display: flex; align-items: center; justify-content: flex-end; gap: 14px; min-height: 40px; margin: 16px 0 40px; color: var(--_muted); }
.bora-settings [data-failed], .bora-settings__error { color: var(--_danger); }
.bora-settings .bora-settings__delete { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; }
.bora-settings__delete p { color: var(--_muted); }
`;
