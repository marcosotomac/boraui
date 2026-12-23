"use client";

import { useState } from "react";
import { AgentChat } from "../../registry/boraui/agent-chat";
import { AgentRun } from "../../registry/boraui/agent-run";
import { ApprovalInbox, type ApprovalRequest } from "../../registry/boraui/approval-inbox";
import { ChatScreen } from "../../registry/boraui/chat-screen";
import { SettingsScreen } from "../../registry/boraui/settings-screen";
import { SignIn } from "../../registry/boraui/sign-in";
import { UsageOverview, type UsagePeriod } from "../../registry/boraui/usage-overview";
import { agents, contextParts, spans } from "./agents";
import { useRichComposer } from "./chat";
import { wait, type Examples } from "./shared";
import { useSimulatedChat } from "./simulated-chat";

const models = [
  { id: "fast", name: "Fast", description: "Short answers, right away" },
  { id: "balanced", name: "Balanced", description: "Everyday work" },
  { id: "deep", name: "Deep", description: "Hard problems, takes longer" },
];

function Chat() {
  const chat = useSimulatedChat();
  const [model, setModel] = useState("balanced");
  const { models: _, folders: _folders, apps: _apps, ...composer } = useRichComposer();
  return <div className="frame" style={{ height: 640 }}><AgentChat {...chat} models={models} model={model} onModelChange={setModel} composer={composer} accept="image/*,.pdf" /></div>;
}

function Screen() {
  const chat = useSimulatedChat();
  const [threads, setThreads] = useState([
    { id: "refund", title: "Damaged jacket", group: "Today" },
    { id: "report", title: "Weekly sales report", group: "Today", busy: true },
    { id: "copy", title: "Homepage headline", group: "Last week" },
    { id: "vendor", title: "Compare shipping vendors", group: "Last week" },
  ]);
  const [thread, setThread] = useState("refund");
  const here = thread === "refund";
  return (
    <div className="frame" style={{ height: 680 }}>
      <ChatScreen
        {...chat}
        brand="Acme Support"
        account="ana@example.com"
        threads={threads}
        threadId={thread}
        onThreadChange={setThread}
        onNewThread={() => {
          const id = `new-${threads.length}`;
          setThreads([{ id, title: "New chat", group: "Today" }, ...threads]);
          setThread(id);
        }}
        messages={here ? chat.messages : []}
        busy={here && chat.busy}
        onSend={(message) => { setThread("refund"); chat.onSend(message); }}
        empty={<p className="quiet">This chat is empty in the demo. Open “Damaged jacket”.</p>}
      />
    </div>
  );
}

const run = (
  <AgentRun
    title="Launch the pricing page"
    status="waiting"
    details="Started by Ana, 18 seconds ago"
    onStop={() => {}}
    tasks={[
      { id: "1", title: "Compare three competitors", status: "success" },
      { id: "2", title: "Draft the copy", status: "running", note: "Second version" },
      { id: "3", title: "Publish the page", status: "waiting", note: "Needs your approval" },
      { id: "4", title: "Tell the sales team", status: "queued" },
    ]}
    agents={agents}
    spans={spans}
    context={{ limit: 200_000, parts: contextParts }}
  />
);

const waiting: ApprovalRequest[] = [
  { id: "1", agent: "Publisher", waiting: "4 min", title: "Publish the pricing page?", description: "Visitors see it right away.", details: [{ label: "Page", value: "/pricing" }, { label: "Changes", value: "3 sections" }], approveLabel: "Publish" },
  { id: "2", agent: "Billing", waiting: "11 min", title: "Send 214 invoices?", description: "They can’t be unsent.", details: [{ label: "Total", value: "$18,460.00" }], approveLabel: "Send" },
  { id: "3", agent: "Cleaner", waiting: "1 h", title: "Delete 3 old backups?", description: "They can’t be recovered.", approveLabel: "Delete backups", denyLabel: "Keep them", destructive: true },
];
function Inbox() {
  const [requests, setRequests] = useState(waiting);
  const answer = async (id: string) => {
    await wait(500);
    setRequests((all) => all.filter((request) => request.id !== id));
  };
  return <ApprovalInbox requests={requests} onApprove={answer} onDeny={answer} />;
}

/** Splits the spend of a period so that the table always adds up to the chart. */
function period(id: string, label: string, spend: [string, number][]): UsagePeriod {
  const total = spend.reduce((sum, [, value]) => sum + value, 0);
  const shares: [string, number][] = [["Support", 0.44], ["Researcher", 0.31], ["Writer", 0.17], ["Billing", 0.08]];
  return { id, label, spend: spend.map(([day, value]) => ({ label: day, value })), breakdown: shares.map(([name, share]) => ({ name, runs: Math.round(total * share * 9), tokens: Math.round(total * share * 240_000), spend: total * share })) };
}
const periods = [
  period("7d", "7 days", [["Mon", 31], ["Tue", 44], ["Wed", 38], ["Thu", 52], ["Fri", 61], ["Sat", 18], ["Sun", 14]]),
  period("30d", "30 days", Array.from({ length: 30 }, (_, day) => [`Dec ${day + 1}`, 26 + ((day * 37) % 29) + (day % 7 < 5 ? 14 : 0)])),
];

const signIn = <SignIn forgotPasswordUrl="#forgot" footer="Any password is wrong in this demo." onSubmit={async () => { await wait(900); return "The email or password is wrong."; }} />;

const settings = (
  <SettingsScreen
    value={{ name: "Support", dailyLimit: 25, approvals: { refund: true, email: false } }}
    rules={[
      { id: "refund", label: "Refunding money", description: "Any amount." },
      { id: "email", label: "Sending email", description: "To people outside the team." },
      { id: "delete", label: "Deleting files" },
    ]}
    onSave={() => wait(800)}
    onDelete={() => wait(800)}
  />
);

export const blocks: Examples = {
  "agent-chat": [["Approve the refund, or write something", <Chat />]],
  "agent-run": [["Select an agent or a step", run]],
  "approval-inbox": [["Answer them all", <Inbox />], ["Up to date", <ApprovalInbox label="Empty approvals" requests={[]} onApprove={() => {}} onDeny={() => {}} />]],
  "usage-overview": [["Change the period", <UsageOverview periods={periods} budget={400} />]],
  "sign-in": [["Try to sign in", signIn]],
  "chat-screen": [["The whole page", <Screen />]],
  "settings-screen": [["Change something and save", settings]],
};
