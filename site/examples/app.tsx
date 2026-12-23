"use client";

import { useState } from "react";
import { Badge } from "../../registry/boraui/badge";
import { BarChart } from "../../registry/boraui/bar-chart";
import { Button } from "../../registry/boraui/button";
import { CommandMenu } from "../../registry/boraui/command-menu";
import { DataTable } from "../../registry/boraui/data-table";
import { Dialog } from "../../registry/boraui/dialog";
import { EmptyState } from "../../registry/boraui/empty-state";
import { Menu } from "../../registry/boraui/menu";
import { SegmentedControl } from "../../registry/boraui/segmented-control";
import { Switch } from "../../registry/boraui/switch";
import { TextField } from "../../registry/boraui/text-field";
import { toast } from "../../registry/boraui/toast";
import { wait, type Examples } from "./shared";

function SavingButton() {
  const [saving, setSaving] = useState(false);
  return <Button loading={saving} onClick={async () => { setSaving(true); await wait(1500); setSaving(false); }}>Save changes</Button>;
}

function EmailField() {
  const [value, setValue] = useState("ana@");
  const [left, setLeft] = useState(true);
  const wrong = left && !/^\S+@\S+\.\S+$/.test(value);
  return <TextField label="Email" type="email" value={value} error={wrong ? "Enter an email like name@example.com." : undefined} onChange={(event) => { setValue(event.target.value); setLeft(false); }} onBlur={() => setLeft(true)} />;
}

function Switches() {
  const [on, setOn] = useState({ summary: true, alerts: false });
  return (
    <div className="panel">
      <Switch label="Weekly summary" description="Every Monday by email." checked={on.summary} onChange={(event) => setOn({ ...on, summary: event.target.checked })} />
      <Switch label="Spending alerts" description="When an agent passes 80% of its limit." checked={on.alerts} onChange={(event) => setOn({ ...on, alerts: event.target.checked })} />
    </div>
  );
}

function Periods() {
  const [value, setValue] = useState("week");
  return <SegmentedControl label="Period" value={value} onChange={setValue} options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]} />;
}

function Models() {
  const [model, setModel] = useState("Balanced");
  return <Menu trigger={model} label={`Model: ${model}`} items={[["Fast", "Short answers, right away"], ["Balanced", "Everyday work"], ["Deep", "Hard problems, takes longer"]].map(([name, description]) => ({ label: name, description, checked: name === model, onSelect: () => setModel(name) }))} />;
}

const actions = (
  <Menu
    trigger="Project"
    items={[
      { label: "Rename…", shortcut: "R", onSelect: () => {} },
      { label: "Duplicate", shortcut: "D", onSelect: () => {} },
      { label: "Move", disabled: true, onSelect: () => {} },
      "separator",
      { label: "Delete…", danger: true, onSelect: () => {} },
    ]}
  />
);

function Commands() {
  const [open, setOpen] = useState(false);
  const run = (title: string) => () => void toast({ title });
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>Search commands</Button>
      <CommandMenu
        open={open}
        onOpenChange={setOpen}
        commands={[
          { id: "new", label: "New chat", group: "Chats", shortcut: "N", onSelect: run("New chat") },
          { id: "archive", label: "Archive this chat", group: "Chats", keywords: "hide remove", onSelect: run("Chat archived") },
          { id: "runs", label: "Go to runs", group: "Go to", keywords: "history activity", onSelect: run("Runs") },
          { id: "usage", label: "Go to usage", group: "Go to", keywords: "cost money billing", onSelect: run("Usage") },
          { id: "invite", label: "Invite someone", group: "Team", onSelect: run("Invitation") },
        ]}
      />
    </>
  );
}

function Rename() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("Pricing page");
  const [saved, setSaved] = useState(name);
  const save = () => { setSaved(name.trim() || saved); setOpen(false); };
  return (
    <>
      <Button variant="secondary" onClick={() => { setName(saved); setOpen(true); }}>Rename “{saved}”</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Rename project" description="Everyone on the team sees the new name." footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={save}>Rename</Button></>}>
        <form onSubmit={(event) => { event.preventDefault(); save(); }}><TextField label="Name" autoComplete="off" value={name} onChange={(event) => setName(event.target.value)} /></form>
      </Dialog>
    </>
  );
}

const runs = [
  { id: "1", name: "Weekly report", status: "Done", cost: 0.42 },
  { id: "2", name: "Refund queue", status: "Failed", cost: 0.08 },
  { id: "3", name: "Pricing research", status: "Done", cost: 1.36 },
  { id: "4", name: "Invoice reminders", status: "Running", cost: 0.19 },
];
type Run = (typeof runs)[number];
const columns = [
  { key: "name", header: "Run", value: (run: Run) => run.name, sortable: true },
  { key: "status", header: "Status", value: (run: Run) => run.status, render: (run: Run) => <Badge tone={run.status === "Done" ? "success" : run.status === "Failed" ? "danger" : "info"}>{run.status}</Badge> },
  { key: "cost", header: "Cost", value: (run: Run) => run.cost, render: (run: Run) => `$${run.cost.toFixed(2)}`, align: "end" as const, sortable: true },
];
function Runs() {
  const [selected, setSelected] = useState<string[]>(["3"]);
  return <DataTable label="Runs" rows={runs} rowId={(run) => run.id} columns={columns} selected={selected} onSelectedChange={setSelected} />;
}

const week = [["Mon", 1840], ["Tue", 2310], ["Wed", 2080], ["Thu", 2960], ["Fri", 3420], ["Sat", 1210], ["Sun", 980]].map(([label, value]) => ({ label: String(label), value: Number(value) }));

export const app: Examples = {
  button: [
    ["Variants", <div className="row"><Button>Save changes</Button><Button variant="secondary">Preview</Button><Button variant="ghost">Cancel</Button><Button variant="danger">Delete</Button></div>],
    ["Sizes", <div className="row"><Button size="sm">Small</Button><Button>Medium</Button><Button size="lg">Large</Button></div>],
    ["Loading on click", <SavingButton />],
    ["Disabled", <Button disabled>Save changes</Button>],
  ],
  "text-field": [["Fix the email", <EmailField />], ["With a hint and a unit", <TextField label="Daily limit" prefix="$" suffix="per day" defaultValue="25" inputMode="decimal" hint="The agent stops when it reaches this amount." />], ["Disabled", <TextField label="Workspace" defaultValue="acme" disabled />]],
  switch: [["Settings", <Switches />], ["Disabled", <div className="panel"><Switch label="Single sign-on" description="Managed by your organization." defaultChecked disabled /></div>]],
  "segmented-control": [["Period", <Periods />]],
  menu: [["One choice", <Models />], ["Actions", actions]],
  "command-menu": [["Press Command K or the button", <Commands />]],
  dialog: [["A short form", <Rename />]],
  toast: [["Two kinds", <div className="row"><Button variant="secondary" onClick={() => toast({ title: "Project archived", action: { label: "Undo", onClick: () => toast({ title: "Project restored", tone: "success" }) } })}>Archive</Button><Button variant="secondary" onClick={() => toast({ title: "The report wasn’t sent", description: "We’ll try again in 5 minutes.", tone: "danger" })}>Send report</Button></div>]],
  "data-table": [
    ["Sort and select", <Runs />],
    ["Loading", <DataTable label="Loading runs" loading rows={[]} rowId={(run: Run) => run.id} columns={columns} />],
    ["Failed", <DataTable label="Failed runs" error="We couldn’t load the runs." onRetry={() => {}} rows={[]} rowId={(run: Run) => run.id} columns={columns} />],
    ["Empty", <DataTable label="No runs" empty={<EmptyState title="No runs yet" description="Start an agent to see its work here." />} rows={[]} rowId={(run: Run) => run.id} columns={columns} />],
  ],
  "bar-chart": [["One week", <div className="panel"><BarChart label="Runs per day" data={week} /></div>], ["No data", <div className="panel"><BarChart label="Runs without data" data={[]} /></div>]],
  badge: [["Tones", <div className="row"><Badge>Draft</Badge><Badge tone="info">Running</Badge><Badge tone="success">Paid</Badge><Badge tone="warning">Due today</Badge><Badge tone="danger">Failed</Badge></div>]],
  "empty-state": [["First use", <EmptyState title="No projects yet" description="Projects keep chats and files together." action={<Button>Create a project</Button>} />]],
};
