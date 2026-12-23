"use client";

import { useEffect, useState } from "react";
import { AgentMark } from "../../registry/boraui/agent-mark";
import { AppLogo, type AppName } from "../../registry/boraui/app-logo";
import { Button } from "../../registry/boraui/button";
import { DriftList } from "../../registry/boraui/drift-list";
import { FoldAway } from "../../registry/boraui/fold-away";
import { KiteProgress } from "../../registry/boraui/kite-progress";
import { MarkerText, type TextMark } from "../../registry/boraui/marker-text";
import { PagePeel } from "../../registry/boraui/page-peel";
import { RewriteText } from "../../registry/boraui/rewrite-text";
import { SegmentedControl } from "../../registry/boraui/segmented-control";
import { SourceTether } from "../../registry/boraui/source-tether";
import { WindTabs } from "../../registry/boraui/wind-tabs";
import type { Examples } from "./shared";

const logo = (app: AppName, size = 22) => <AppLogo app={app} size={size} label={null} />;

const tones = {
  draft: "Hi Ana, sorry about the jacket. We have refunded $48 to your card and it should arrive within five days. You can keep the jacket.",
  short: "Hi Ana, we have refunded $48 to your card. You can keep the jacket.",
  warm: "Hi Ana, we are so sorry about the jacket. That is not how it should arrive. We have refunded $48 to your card and it should be there within five days. Please keep the jacket, with our thanks for the photo.",
};
function Rewriting() {
  const [tone, setTone] = useState<keyof typeof tones>("draft");
  return (
    <div className="panel" style={{ maxWidth: 520, gap: 18 }}>
      <SegmentedControl label="Tone" value={tone} onChange={setTone} options={[{ value: "draft", label: "Draft" }, { value: "short", label: "Shorter" }, { value: "warm", label: "Warmer" }]} />
      <div style={{ minHeight: 172, fontSize: 17, lineHeight: "28px" }}><RewriteText>{tones[tone]}</RewriteText></div>
    </div>
  );
}

const runs = [
  { id: "refunds", agent: "Billing", title: "Refund three orders", minutes: 4, app: "stripe", rank: 2 },
  { id: "inbox", agent: "Support", title: "Answer 14 emails", minutes: 12, app: "gmail", rank: 1 },
  { id: "notes", agent: "Archivist", title: "File the meeting notes", minutes: 2, app: "notion", rank: 4 },
  { id: "review", agent: "Reviewer", title: "Review the checkout change", minutes: 9, app: "github", rank: 3 },
] satisfies { id: string; agent: string; title: string; minutes: number; app: AppName; rank: number }[];
function Queue() {
  const [order, setOrder] = useState<"urgent" | "quick">("urgent");
  const [finished, setFinished] = useState<string[]>([]);
  const shown = runs.filter((run) => !finished.includes(run.id)).sort((a, b) => (order === "urgent" ? a.rank - b.rank : a.minutes - b.minutes));
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 16, width: "100%", maxWidth: 480, minHeight: 330, alignContent: "start" }}>
      <SegmentedControl label="Order" value={order} onChange={setOrder} options={[{ value: "urgent", label: "Most urgent" }, { value: "quick", label: "Quickest" }]} />
      <DriftList label="Queue">
        {shown.map((run) => (
          <div key={run.id} className="panel" style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px" }}>
            <AgentMark name={run.agent} size={30} label={null} />
            <span style={{ flex: 1, minWidth: 0 }}>{run.title}<br /><span style={{ color: "var(--soft)" }}>{run.agent}, {run.minutes} min</span></span>
            {logo(run.app)}
            <Button size="sm" variant="ghost" aria-label={`Finish: ${run.title}`} onClick={() => setFinished([...finished, run.id])}>Done</Button>
          </div>
        ))}
      </DriftList>
      {finished.length > 0 && <div style={{ textAlign: "center" }}><Button size="sm" variant="secondary" onClick={() => setFinished([])}>Bring them back</Button></div>}
    </div>
  );
}

const contract = "This agreement renews every year on March 1. Either side may cancel in writing 60 days before that date. Prices may go up by 12% at each renewal. The supplier will answer support requests within a reasonable time.";
const marks: TextMark[] = [
  { text: "60 days before that date", note: "the last day is December 31" },
  { text: "up by 12% at each renewal", hue: "pink", note: "higher than your other contracts" },
  { text: "within a reasonable time", kind: "underline", hue: "teal", note: "ask for a number of hours" },
];
function Reading() {
  const [round, setRound] = useState(0);
  return (
    <div className="panel" style={{ maxWidth: 520, padding: 24, gap: 18 }}>
      <p style={{ margin: 0, fontSize: 17, lineHeight: "30px" }}><MarkerText key={round} marks={marks}>{contract}</MarkerText></p>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <AgentMark name="Reviewer" size={28} label={null} /><span style={{ flex: 1, color: "var(--soft)" }}>Reviewer found three things</span>
        <Button size="sm" variant="secondary" onClick={() => setRound(round + 1)}>Read it again</Button>
      </div>
    </div>
  );
}

const Tether = () => (
  <SourceTether
    answer={["The launch moved to ", { text: "Thursday, January 14", source: "mail" }, " because the photos arrive late. The budget is still ", { text: "$18,400", source: "sheet" }, ", with ", { text: "$2,100 left for ads", source: "sheet" }, ". Marta wants ", { text: "one message for both cities", source: "notes" }, "."]}
    sources={[
      { id: "notes", title: "Launch meeting", detail: "Second page, Marta", logo: logo("notion") },
      { id: "mail", title: "New date for the photos", detail: "Monday, 16:20", logo: logo("gmail") },
      { id: "sheet", title: "Launch budget", detail: "Rows 4 and 19", logo: logo("google-sheets") },
    ]}
  />
);

const paper = { boxSizing: "border-box", height: 340, padding: "26px 28px", fontSize: 15, lineHeight: "26px" } as const;
const Peel = () => (
  <div style={{ width: "100%", maxWidth: 560 }}>
    <PagePeel
      frontLabel="Your notes"
      backLabel="What Writer made"
      front={<div style={{ ...paper, background: "#fbf3dc", color: "#4a3d22" }}><b style={{ fontWeight: 500 }}>call w/ Marta</b><br />photos late!! → thurs 14?<br />budget 18.4k, spent 16.3<br />ads = whatever is left<br />Lisbon + Porto same msg<br />ask Ana about the shop window<br />cake for the 14th??</div>}
      back={<div style={{ ...paper, background: "var(--card)" }}><b style={{ fontSize: 21, fontWeight: 500, letterSpacing: "-0.03em" }}>Launch plan</b><div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "8px 22px", marginTop: 14 }}><span style={{ color: "var(--soft)" }}>Date</span><span>Thursday, January 14</span><span style={{ color: "var(--soft)" }}>Cities</span><span>Lisbon and Porto</span><span style={{ color: "var(--soft)" }}>Budget</span><span>$18,400</span><span style={{ color: "var(--soft)" }}>Ads</span><span>$2,100</span><span style={{ color: "var(--soft)" }}>To ask</span><span>Ana, about the shop window</span></div></div>}
    />
  </div>
);

function Flight() {
  const [value, setValue] = useState(18);
  const [status, setStatus] = useState<"running" | "paused" | "error">("running");
  const done = value >= 100;
  useEffect(() => {
    if (status !== "running" || done) return;
    const timer = setTimeout(() => setValue(Math.min(100, value + [3, 9, 2, 14, 5][value % 5])), [700, 420, 1500, 500][value % 4]);
    return () => clearTimeout(timer);
  }, [value, status, done]);
  const restart = () => { setValue(4); setStatus("running"); };
  return (
    <div className="panel" style={{ maxWidth: 520, padding: 22 }}>
      <KiteProgress
        label={done ? "2,400 contacts are in" : "Bringing in 2,400 contacts"}
        value={value}
        status={done ? "done" : status}
        detail={done ? "12 were already there" : status === "error" ? "The file stopped at row 1,132. Nothing was lost." : status === "paused" ? "Paused" : `${Math.round(value * 24).toLocaleString("en-US")} so far`}
      />
      <div style={{ display: "flex", gap: 8 }}>
        {done || status === "error" ? <Button size="sm" variant="secondary" onClick={restart}>{done ? "Fly again" : "Try again"}</Button> : (
          <><Button size="sm" variant="secondary" onClick={() => setStatus(status === "paused" ? "running" : "paused")}>{status === "paused" ? "Continue" : "Pause"}</Button><Button size="sm" variant="ghost" onClick={() => setStatus("error")}>Break it</Button></>
        )}
      </div>
    </div>
  );
}

const rows = (items: [string, string][]) => <div className="panel" style={{ gap: 12 }}>{items.map(([a, b]) => <div key={a} style={{ display: "flex", justifyContent: "space-between", gap: 16 }}><span>{a}</span><span style={{ color: "var(--soft)" }}>{b}</span></div>)}</div>;
function Tabs() {
  const [tab, setTab] = useState("steps");
  return (
    <div style={{ width: "100%", maxWidth: 520 }}>
      <WindTabs
        label="Run details"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "steps", label: "Steps", count: 4, panel: rows([["Read the email", "2 s"], ["Find the order", "4 s"], ["Check the policy", "1 s"], ["Refund $48.00", "Waiting for you"]]) },
          { id: "files", label: "Files", count: 2, panel: rows([["damaged-jacket.jpg", "1.2 MB"], ["order-10482.pdf", "86 KB"]]) },
          { id: "apps", label: "Apps", panel: rows([["Gmail", "Read and draft"], ["Shopify", "Read"], ["Stripe", "Refund up to $50"]]) },
          { id: "cost", label: "Cost", panel: rows([["Tokens", "12,480"], ["Total", "$0.04"]]) },
        ]}
      />
    </div>
  );
}

const letters = [
  { id: "ana", from: "Ana Ruiz", text: "The jacket arrived with a torn sleeve. I’m sending a photo so you can see it.", app: "gmail" },
  { id: "ship", from: "Shipping", text: "Order 10482 is waiting at the Lisbon warehouse until someone confirms the address.", app: "shopify" },
  { id: "team", from: "Marta", text: "Can the launch message be the same in both cities? I’d like to print it on Monday.", app: "slack" },
] satisfies { id: string; from: string; text: string; app: AppName }[];
function Letters() {
  const [gone, setGone] = useState<string[]>([]);
  return (
    <div style={{ width: "100%", maxWidth: 480, minHeight: 400 }}>
      {letters.map((letter) => (
        <FoldAway key={letter.id} show={!gone.includes(letter.id)}>
          <div style={{ paddingBottom: 10 }}>
            <div className="panel" style={{ gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>{logo(letter.app)}<b style={{ flex: 1, fontWeight: 500 }}>{letter.from}</b><Button size="sm" variant="secondary" aria-label={`Archive the message from ${letter.from}`} onClick={() => setGone([...gone, letter.id])}>Archive</Button></div>
              <p style={{ margin: 0, color: "var(--soft)" }}>{letter.text}</p>
            </div>
          </div>
        </FoldAway>
      ))}
      {gone.length > 0 && <div style={{ textAlign: "center" }}><Button size="sm" variant="ghost" onClick={() => setGone(gone.slice(0, -1))}>Undo</Button></div>}
    </div>
  );
}

export const breeze: Examples = {
  "rewrite-text": [["Change the tone", <Rewriting />]],
  "drift-list": [["Change the order, or finish one", <Queue />]],
  "marker-text": [["Reading a contract", <Reading />]],
  "source-tether": [["Touch a claim or a source", <Tether />]],
  "page-peel": [["Pull the page", <Peel />]],
  "kite-progress": [["Pause it or break it", <Flight />]],
  "wind-tabs": [["Move between tabs", <Tabs />]],
  "fold-away": [["Archive, then undo", <Letters />]],
};
