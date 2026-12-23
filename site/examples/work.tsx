"use client";

import { useEffect, useRef, useState } from "react";
import type { ChatMessage, ChatPart } from "../../registry/boraui/agent-chat";
import { AgentIcon, type AgentIconName } from "../../registry/boraui/agent-icon";
import { AnalystScreen } from "../../registry/boraui/analyst-screen";
import { AppLogo, type AppName } from "../../registry/boraui/app-logo";
import { Button } from "../../registry/boraui/button";
import { FilesScreen, type WorkFile } from "../../registry/boraui/files-screen";
import { FlowCanvas, type FlowLink, type FlowStep } from "../../registry/boraui/flow-canvas";
import { FlowScreen } from "../../registry/boraui/flow-screen";
import { FolderNest } from "../../registry/boraui/folder-nest";
import { KeyFigures, type KeyFigure } from "../../registry/boraui/key-figures";
import { SegmentedControl } from "../../registry/boraui/segmented-control";
import { Switch } from "../../registry/boraui/switch";
import { TextField } from "../../registry/boraui/text-field";
import { TideChart, type TidePoint } from "../../registry/boraui/tide-chart";
import { toast } from "../../registry/boraui/toast";
import { WorkbenchScreen } from "../../registry/boraui/workbench-screen";
import { Desktop } from "../desktop";
import { useAcme } from "./acme";
import { useRichComposer } from "./chat";
import { wait, type Examples } from "./shared";

const logo = (app: AppName, size = 24) => <AppLogo app={app} size={size} label={null} />;
const icon = (name: AgentIconName, size = 24) => <AgentIcon name={name} size={size} />;
const say = (title: string) => () => void toast({ title });

/** Runs steps in waves. Each wave starts when the one before it ends. */
function useRun(waves: string[][]) {
  const [wave, setWave] = useState(-1);
  const running = wave >= 0 && wave < waves.length;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setWave(wave + 1), 1700);
    return () => clearTimeout(timer);
  }, [wave, running]);
  const status = (id: string) => {
    if (wave < 0) return undefined;
    const at = waves.findIndex((ids) => ids.includes(id));
    return at < 0 ? "skipped" as const : at < wave ? "success" as const : at === wave ? "running" as const : "queued" as const;
  };
  return { status, running, done: wave >= waves.length, start: () => setWave(0) };
}

const refund: FlowStep[] = [
  { id: "mail", kind: "When", title: "A customer writes", detail: "support@acme.com", logo: logo("gmail"), x: 0, y: 130 },
  { id: "read", kind: "Agent", title: "Understand it", detail: "What happened, and to what", agent: "Support", x: 310, y: 130 },
  { id: "big", kind: "Choose", title: "Over $50?", detail: "Looks at the order total", logo: icon("parallel"), x: 620, y: 130 },
  { id: "ask", kind: "Ask", title: "Get a yes", detail: "In #refunds", logo: logo("slack"), x: 930, y: 20 },
  { id: "pay", kind: "Do", title: "Refund the order", detail: "To the same card", logo: logo("stripe"), x: 930, y: 240 },
];
const refundLinks: FlowLink[] = [{ from: "mail", to: "read" }, { from: "read", to: "big" }, { from: "big", to: "ask", label: "Yes" }, { from: "big", to: "pay", label: "No" }];

function useFlow(first: FlowStep[], firstLinks: FlowLink[]) {
  const [steps, setSteps] = useState(first);
  const [links, setLinks] = useState(firstLinks);
  const [selected, onSelect] = useState<string>();
  return {
    steps, setSteps, links, setLinks, selected, onSelect,
    onMove: (id: string, place: { x: number; y: number }) => setSteps((all) => all.map((step) => (step.id === id ? { ...step, ...place } : step))),
    onLink: (from: string, to: string) => setLinks((all) => [...all, { from, to }]),
  };
}

function Canvas() {
  const { setSteps: _, setLinks: __, ...flow } = useFlow(refund, refundLinks);
  const run = useRun([["mail"], ["read"], ["big"], ["pay"]]);
  return (
    <div className="frame" style={{ height: 480 }}>
      <FlowCanvas {...flow} label="Refund a damaged order" steps={flow.steps.map((step) => ({ ...step, status: run.status(step.id) }))} actions={<Button size="sm" loading={run.running} onClick={run.start}>{run.done ? "Run it again" : "Run it"}</Button>} />
    </div>
  );
}

function Stuck() {
  const [answer, setAnswer] = useState("");
  return (
    <div className="frame" style={{ height: 460 }}>
      <FlowCanvas
        label="Monthly report"
        direction="down"
        steps={[
          { id: "a", kind: "Agent", title: "Collect the numbers", agent: "Researcher", status: answer ? "success" : "waiting", detail: answer || "Needs HubSpot", x: 0, y: 0, ask: answer ? undefined : { text: "I can’t see the sales. Where should I look?", choices: [{ label: "In Salesforce", logo: logo("salesforce", 16), onClick: () => setAnswer("From Salesforce") }, { label: "Leave them out", onClick: () => setAnswer("Without sales") }] } },
          { id: "b", kind: "Agent", title: "Write it down", agent: "Writer", status: answer ? "running" : "queued", detail: "Two pages", x: 280, y: answer ? 170 : 210 },
        ]}
        links={[{ from: "a", to: "b" }]}
      />
    </div>
  );
}

// Weekly revenue in thousands, this year and last
const thisYear = [71, 74, 73, 78, 80, 79, 84, 88, 134, 102, 97, 99, 101];
const lastYear = [64, 63, 67, 66, 70, 69, 71, 72, 84, 79, 78, 80, 83];
const weeks: TidePoint[] = thisYear.map((value, i) => ({ label: `W${27 + i}`, value: value * 1000, before: lastYear[i] * 1000 }));
const money = (value: number) => (Math.abs(value) >= 1e6 ? `$${(value / 1e6).toFixed(2)}M` : `$${Math.round(value / 1000)}K`);
const forecast: TidePoint[] = [...weeks.slice(5).map(({ label, value }) => ({ label, value })), ...[104, 108, 113, 121, 134, 142].map((value, i) => ({ label: `W${40 + i}`, value: value * 1000, range: [(value - 4 - i * 4) * 1000, (value + 4 + i * 5) * 1000] as [number, number] }))];
const figures: KeyFigure[] = [
  { label: "Revenue", value: "$1.16M", change: 22.4, trail: thisYear },
  { label: "New customers", value: "1,284", change: 9.1, trail: [80, 86, 84, 92, 95, 91, 99, 104, 130, 112, 108, 101, 102] },
  { label: "People who left", value: "2.1%", change: -0.6, lowerIsBetter: true, trail: [2.9, 2.8, 2.8, 2.7, 2.6, 2.7, 2.5, 2.4, 2.2, 2.3, 2.2, 2.1, 2.1] },
];

const Tide = () => <div className="panel" style={{ maxWidth: 640, padding: 24 }}><TideChart label="Weekly revenue" data={weeks} names={{ now: "This year", before: "Last year" }} format={money} note={{ at: 8, text: "Back to school" }} onAsk={({ from, to }) => toast({ title: `What happened from ${weeks[from].label} to ${weeks[to].label}?` })} /></div>;

const folders = [
  { id: "launch", name: "Winter launch", detail: "12 files, shared with Marta", hue: "blue" as const, peek: [logo("figma", 26), logo("notion", 26), logo("google-sheets", 26)], agent: "Writer" },
  { id: "brand", name: "Brand", detail: "8 files, shared", hue: "pink" as const, peek: [logo("figma", 26), logo("dropbox", 26)] },
  { id: "money", name: "Invoices", detail: "46 files, only you", hue: "green" as const, peek: [logo("stripe", 26), logo("excel", 26), logo("google-drive", 26)] },
  { id: "people", name: "Hiring", detail: "4 files, only you", hue: "violet" as const, peek: [logo("notion", 26), logo("linkedin", 26)] },
];
const Nests = () => <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 28, width: "100%", maxWidth: 620, paddingTop: 20 }}>{folders.slice(0, 3).map(({ id, ...folder }) => <FolderNest key={id} {...folder} onOpen={say(`Opening ${folder.name}`)} />)}</div>;

const files: WorkFile[] = [
  { id: "plan", name: "Launch plan", kind: "document", app: "notion", by: { name: "Writer", agent: true }, did: "Moved the date to January 14", day: "Today" },
  { id: "budget", name: "Launch budget", kind: "sheet", app: "google-sheets", by: { name: "Analyst", agent: true }, did: "Added the ads", day: "Today" },
  { id: "photo", name: "lamp-04-window.jpg", kind: "image", app: "dropbox", by: { name: "Marta" }, did: "Uploaded 12 photos", day: "Today" },
  { id: "deck", name: "For the Lisbon shop", kind: "slides", by: { name: "Ana" }, did: "Changed the first slide", day: "Today" },
  { id: "invoice", name: "Invoice 2026-118", kind: "pdf", app: "stripe", by: { name: "Billing", agent: true }, did: "Matched it with the payment", day: "Yesterday" },
  { id: "boxes", name: "Box design", kind: "design", app: "figma", by: { name: "Mia" }, did: "Approved the green one", day: "Yesterday" },
  { id: "returns", name: "Why people return things", kind: "document", app: "google-drive", by: { name: "Researcher", agent: true }, did: "Read 214 emails for this", day: "Yesterday" },
];
function Files() {
  const shell = useAcme("files");
  const [all, setAll] = useState(files);
  return (
    <Desktop height={900}>
      <FilesScreen
        shell={{ ...shell, nav: [...shell.nav.slice(0, 3), { id: "files", label: "Files", icon: <AgentIcon name="source" size={19} /> }, ...shell.nav.slice(3)] }}
        folders={folders}
        files={all}
        onOpenFolder={(id) => toast({ title: `Opening ${folders.find((folder) => folder.id === id)?.name}` })}
        onOpenFile={(id) => toast({ title: `Opening ${all.find((file) => file.id === id)?.name}` })}
        onNewFolder={say("Name your folder here")}
        onUpload={(added) => setAll((now) => [...added.map((file, i): WorkFile => ({ id: `${file.name}${now.length + i}`, name: file.name, kind: file.type.startsWith("image/") ? "image" : "document", by: { name: "Ana" }, did: "Uploaded it", day: "Today" })), ...now])}
      />
    </Desktop>
  );
}

const pieces = [
  { label: "When it starts", items: [
    { id: "mail", label: "New email", hint: "Someone writes to an address", logo: logo("gmail", 20) },
    { id: "order", label: "New order", hint: "Someone buys in the shop", logo: logo("shopify", 20) },
    { id: "clock", label: "At a time", hint: "Every Monday at nine, for example", logo: icon("replay", 20) },
  ] },
  { label: "Agents", items: [
    { id: "support", label: "Support", hint: "Reads and answers people", agent: "Support" },
    { id: "writer", label: "Writer", hint: "Drafts anything with words", agent: "Writer" },
    { id: "reviewer", label: "Reviewer", hint: "Checks before it goes out", agent: "Reviewer" },
  ] },
  { label: "What it does", items: [
    { id: "slack", label: "Message a channel", hint: "Posts in Slack", logo: logo("slack", 20) },
    { id: "stripe", label: "Refund", hint: "Returns the money of an order", logo: logo("stripe", 20) },
    { id: "sheets", label: "Add a row", hint: "Writes in a spreadsheet", logo: logo("google-sheets", 20) },
    { id: "choose", label: "Choose a way", hint: "Goes one way or the other", logo: icon("parallel", 20) },
    { id: "wait", label: "Ask a person", hint: "Waits for a yes", logo: icon("guard", 20) },
  ] },
];
function Builder() {
  const shell = useAcme("flows");
  const flow = useFlow(refund, refundLinks);
  const run = useRun([["mail"], ["read"], ["big"], ["pay"]]);
  const made = useRef(0);
  const chosen = flow.steps.find((step) => step.id === flow.selected);
  const change = (id: string, next: Partial<FlowStep>) => flow.setSteps((all) => all.map((step) => (step.id === id ? { ...step, ...next } : step)));
  function add(piece: string, place?: { x: number; y: number }) {
    const group = pieces.find((entry) => entry.items.some((item) => item.id === piece));
    const item = group?.items.find((entry) => entry.id === piece);
    if (!group || !item) return;
    const after = chosen ?? flow.steps.at(-1);
    const id = `${piece}-${++made.current}`;
    flow.setSteps((all) => [...all, { id, kind: group === pieces[0] ? "When" : group === pieces[1] ? "Agent" : "Do", title: item.label, detail: item.hint, agent: "agent" in item ? item.agent : undefined, logo: "logo" in item ? item.logo : undefined, ...(place ?? { x: (after?.x ?? 0) + 310, y: after?.y ?? 0 }) }]);
    if (!place && after) flow.setLinks((all) => [...all, { from: after.id, to: id }]);
    flow.onSelect(id);
  }
  return (
    <Desktop height={860}>
      <FlowScreen
        shell={{ ...shell, title: "Refund a damaged order", nav: [...shell.nav.slice(0, 3), { id: "flows", label: "Flows", icon: <AgentIcon name="merge" size={19} /> }, ...shell.nav.slice(3)], actions: <Button size="sm" onClick={say("Your flow is live")}>Turn it on</Button> }}
        pieces={pieces}
        onAdd={add}
        flow={{ ...flow, label: "Refund a damaged order", steps: flow.steps.map((step) => ({ ...step, status: run.status(step.id) })), actions: <Button size="sm" variant="secondary" loading={run.running} onClick={() => { flow.onSelect(undefined); run.start(); }}>Try it with an old email</Button> }}
        settings={chosen && (
          <div key={chosen.id} style={{ display: "grid", gap: 18, padding: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 15, fontWeight: 550 }}>{chosen.logo}{chosen.kind}</div>
            <TextField label="Name" value={chosen.title} onChange={(event) => change(chosen.id, { title: event.target.value })} />
            <TextField label="In a few words" value={chosen.detail ?? ""} onChange={(event) => change(chosen.id, { detail: event.target.value })} />
            <Switch label="Ask me before it runs" defaultChecked={chosen.id === "pay"} />
            <Button variant="secondary" onClick={() => { flow.setSteps((all) => all.filter((step) => step.id !== chosen.id)); flow.setLinks((all) => all.filter((link) => link.from !== chosen.id && link.to !== chosen.id)); flow.onSelect(undefined); }}>Remove this step</Button>
          </div>
        )}
      />
    </Desktop>
  );
}

const user = (id: string, text: string): ChatMessage => ({ id, from: "user", parts: [{ type: "text", text }] });
const reply = (id: string, ...parts: (string | ChatPart)[]): ChatMessage => ({ id, from: "assistant", parts: parts.map((part) => (typeof part === "string" ? { type: "text", text: part } : part)) });

function Crew() {
  const shell = useAcme("r-2");
  const { models, folders: _, apps: __, ...composer } = useRichComposer();
  const [answer, setAnswer] = useState<"salesforce" | "skip">();
  const [extra, setExtra] = useState<ChatMessage[]>([]);
  const run = useRun([["lead"], ["research"], ["charts", "words"], ["send"]]);
  const settle = (value: "salesforce" | "skip") => { setAnswer(value); run.start(); };
  const status = (id: string) => (answer ? run.status(id) : id === "lead" ? "running" : id === "research" ? "waiting" : "queued");
  const choices = [{ label: "Use Salesforce", logo: logo("salesforce", 16), onClick: () => settle("salesforce") }, { label: "Leave sales out", onClick: () => settle("skip") }];
  const steps: FlowStep[] = [
    { id: "lead", kind: "Leads", title: "Planner", agent: "Planner", detail: answer ? "Handed out the work" : "Watching the team", x: 290, y: 0 },
    { id: "research", kind: "Numbers", title: "Researcher", agent: "Researcher", detail: answer === "skip" ? "Without the sales" : answer ? "Reading Salesforce" : "Can’t see the sales", ask: answer ? undefined : { text: "HubSpot is closed to me. Is there another place?", choices }, x: 0, y: 170 },
    { id: "charts", kind: "Charts", title: "Analyst", agent: "Analyst", detail: "Six charts", x: 290, y: 170 },
    { id: "words", kind: "Words", title: "Writer", agent: "Writer", detail: "Eight slides", x: 580, y: 170 },
    { id: "send", kind: "Sends", title: "Publisher", agent: "Publisher", detail: "To the board, after your yes", x: 435, y: 340 },
  ];
  return (
    <Desktop height={860}>
      <WorkbenchScreen
        shell={{ ...shell, title: "Report for the board" }}
        waiting={!answer}
        stageLabel="Agents"
        stageNote={run.done ? "Ready for your yes" : answer ? "On it" : "Researcher needs you"}
        chat={{
          composer: { ...composer, placeholder: "Tell them something" },
          messages: [
            user("q", "Prepare the report for the board and send it on Friday"),
            reply("a", "Researcher gathers the numbers, Analyst draws them, Writer puts it in words and Publisher sends it once you say yes.", ...(answer ? [] : ["Researcher is stuck. HubSpot is closed, and the forecast needs the sales of this quarter.", { type: "next", items: choices.map(({ label, onClick }) => ({ label, onClick })) } as ChatPart])),
            ...(answer ? [user("b", answer === "skip" ? "Leave the sales out" : "Use Salesforce"), reply("c", answer === "skip" ? "Fine. The report will say that sales are missing." : "Found them. Researcher is reading 48 deals.")] : []),
            ...(run.done ? [reply("d", "The report is ready: eight slides and six charts. Shall I send it on Friday at nine?")] : []),
            ...extra,
          ],
          models: models.options, model: models.value, onModelChange: models.onChange,
          onSend: ({ text }) => setExtra((all) => [...all, user(`u${all.length}`, text), reply(`r${all.length}`, "I’ve passed it on. This is a scripted demo, so nobody is really listening.")]),
        }}
        stage={<FlowCanvas label="The team behind the report" direction="down" steps={steps.map((step) => ({ ...step, status: status(step.id) }))} links={[{ from: "lead", to: "research" }, { from: "lead", to: "charts" }, { from: "lead", to: "words" }, { from: "charts", to: "send" }, { from: "words", to: "send" }]} />}
      />
    </Desktop>
  );
}

const post: FlowStep[] = [
  { id: "monday", kind: "When", title: "Every Monday at 9", detail: "Lisbon time", logo: icon("replay"), x: 0, y: 100 },
  { id: "ideas", kind: "Read", title: "Ideas for the week", detail: "Content calendar", logo: logo("google-sheets"), x: 290, y: 100 },
  { id: "write", kind: "Agent", title: "Write each post", detail: "In Acme’s voice", agent: "Writer", x: 580, y: 100 },
  { id: "check", kind: "Agent", title: "Check it", detail: "Facts, links and length", agent: "Reviewer", x: 870, y: 100 },
  { id: "publish", kind: "Do", title: "Schedule it", detail: "One each day", logo: logo("instagram"), x: 1160, y: 10 },
  { id: "doubt", kind: "Ask", title: "Show it to Marta", detail: "In #content", logo: logo("slack"), x: 1160, y: 210 },
];
const postLinks: FlowLink[] = [{ from: "monday", to: "ideas" }, { from: "ideas", to: "write" }, { from: "write", to: "check" }, { from: "check", to: "publish", label: "Good" }, { from: "check", to: "doubt", label: "Unsure" }];
function Weaver() {
  const shell = useAcme("plan");
  const [built, setBuilt] = useState(post.length);
  const [live, setLive] = useState(false);
  const [extra, setExtra] = useState<ChatMessage[]>([]);
  const flow = useFlow(post, postLinks);
  const run = useRun([["monday"], ["ideas"], ["write"], ["check"], ["publish", "doubt"]]);
  useEffect(() => {
    if (built >= post.length) return;
    const timer = setTimeout(() => setBuilt(built + 1), 620);
    return () => clearTimeout(timer);
  }, [built]);
  const shown = flow.steps.slice(0, built).map((step) => ({ ...step, status: run.status(step.id) }));
  const ready = built >= post.length;
  const rows = [["Three reasons to turn off the big light", "Tuesday"], ["How the lamp 04 is made", "Wednesday"], ["A question for Marta: is the price right?", "Waiting"]];
  return (
    <Desktop height={860}>
      <WorkbenchScreen
        shell={{ ...shell, title: "Posts for the week", actions: <Button size="sm" disabled={!run.done || live} onClick={() => { setLive(true); toast({ title: "It starts next Monday", tone: "success" }); }}>{live ? "It’s on" : "Turn it on"}</Button> }}
        stageLabel="Flow"
        chat={{
          busy: !ready || run.running,
          composer: { placeholder: "Change something" },
          messages: [
            user("q", "Every Monday, turn the ideas in our sheet into posts and spread them over the week"),
            reply("a", ready ? "Here it is, in six steps. Reviewer reads every post, and Marta sees the ones it isn’t sure about. Nothing goes out until you turn it on." : "Tying the steps together…", ...(ready && !run.running && !run.done ? [{ type: "next", items: [{ label: "Try it with last week", onClick: run.start }, { label: "Build it again", onClick: () => setBuilt(1) }] } as ChatPart] : [])),
            ...(run.running || run.done ? [user("t", "Try it with last week"), reply("r", run.done ? "It works. Two posts are ready, and one has a price I’d like Marta to see. Turn it on when you want." : "Trying it with three ideas from last week. This won’t post anything.")] : []),
            ...extra,
          ],
          onSend: ({ text }) => setExtra((all) => [...all, user(`u${all.length}`, text), reply(`r${all.length}`, "This is a scripted demo, so I can’t change it from here. Move the steps with your hands.")]),
        }}
        stage={<FlowCanvas label="Posts for the week" steps={shown} links={flow.links.filter((link) => [link.from, link.to].every((id) => shown.some((step) => step.id === id)))} selected={flow.selected} onSelect={flow.onSelect} onMove={flow.onMove} onLink={flow.onLink} />}
        shelf={run.done && <div style={{ display: "grid", gap: 10, padding: "18px 22px" }}><b style={{ fontWeight: 550 }}>What came out</b>{rows.map(([title, day]) => <div key={title} style={{ display: "flex", justifyContent: "space-between", gap: 16 }}><span>{title}</span><span style={{ color: "var(--soft)" }}>{day}</span></div>)}</div>}
      />
    </Desktop>
  );
}

const regions = [["Europe", 0.52, 14], ["North America", 0.36, 31], ["Asia", 0.12, 2]] as const;
function Analyst() {
  const shell = useAcme("r-2");
  const [kept, onKeep] = useState<string[]>(["summary"]);
  const [more, setMore] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);
  async function answer(question: string, ...parts: (string | ChatPart)[]) {
    const id = String(more.length);
    setMore((all) => [...all, user(`q${id}`, question), reply(`a${id}`, { type: "reasoning", streaming: true, startedAt: Date.now() })]);
    setBusy(true);
    await wait(1300);
    setMore((all) => all.map((message) => (message.id === `a${id}` ? reply(`a${id}`, ...parts) : message)));
    setBusy(false);
  }
  const ask = (from: string, to: string) => answer(`What happened between ${from} and ${to}?`, "School starts again in those weeks. The desk lamp sold 640 units, four times its usual, and most came from the email of August 24.", { type: "sources", items: [{ title: "Shopify orders", url: "https://example.com/orders" }, { title: "Email of August 24", url: "https://example.com/email" }] });
  return (
    <Desktop height={900}>
      <AnalystScreen
        shell={{ ...shell, title: "How the summer went" }}
        kept={kept}
        onKeep={onKeep}
        share={<Button size="sm" onClick={say("The report is on its way to Marta")}>Send it</Button>}
        chat={{
          busy,
          composer: { placeholder: "Ask about the numbers" },
          messages: [
            user("q", "How did the summer go?"),
            reply("a", "Better than last year. You sold $1.16M, 22% more. It grew slowly until the week school started, then settled higher than before.",
              { type: "view", id: "summary", title: "The summer in three numbers", node: <KeyFigures figures={figures} than="than last year" /> },
              { type: "view", id: "weeks", title: "Week by week", node: <TideChart label="Weekly revenue" data={weeks} names={{ now: "This year", before: "Last year" }} format={money} note={{ at: 8, text: "Back to school" }} height={180} onAsk={({ from, to }) => ask(weeks[from].label, weeks[to].label)} /> },
              { type: "next", items: [
                { label: "Where did it come from?", onClick: () => answer("Where did it come from?", "Half of it is still Europe, but North America grew the fastest.", { type: "view", id: "regions", title: "By region", node: <KeyFigures figures={regions.map(([label, share, change]) => ({ label, value: money(1161000 * share), change }))} than="than last year" /> }) },
                { label: "What’s next?", onClick: () => answer("What’s next?", "If nothing changes, the week before Christmas should reach about $142K. The dotted part is my guess, and the shade is how unsure I am.", { type: "view", id: "forecast", title: "Until Christmas", node: <TideChart label="Revenue until week 45" data={forecast} names={{ now: "Revenue", before: "" }} format={money} height={180} /> }) },
              ] }),
            ...more,
          ],
          onSend: ({ text }) => void answer(text, "This is a scripted demo, so I only know the answers behind the buttons."),
        }}
      />
    </Desktop>
  );
}

function Forecast() {
  const [view, setView] = useState<"past" | "next">("next");
  return (
    <div className="panel" style={{ maxWidth: 640, padding: 24, gap: 20 }}>
      <SegmentedControl label="Period" value={view} onChange={setView} options={[{ value: "past", label: "Until now" }, { value: "next", label: "With a forecast" }]} />
      <TideChart key={view} label="Weekly revenue" data={view === "past" ? forecast.slice(0, 8) : forecast} names={{ now: "Revenue", before: "" }} format={money} />
    </div>
  );
}

export const work: Examples = {
  "flow-canvas": [["Move a step, pull a string, run it", <Canvas />], ["A step that needs you", <Stuck />]],
  "tide-chart": [["Drag over some weeks and ask", <Tide />], ["What may come next", <Forecast />]],
  "key-figures": [["The summer", <div className="panel" style={{ maxWidth: 620, padding: 26 }}><KeyFigures figures={figures} than="than last year" /></div>]],
  "folder-nest": [["Come closer", <Nests />]],
  "files-screen": [["Find it by who made it, or drop a file", <Files />]],
  "flow-screen": [["Drag a piece onto the canvas", <Builder />]],
  "workbench-screen": [["An agent is stuck. Answer it anywhere", <Crew key="crew" />], ["A flow built by talking", <Weaver key="weaver" />]],
  "analyst-screen": [["Drag over the chart, or keep an answer", <Analyst />]],
};
