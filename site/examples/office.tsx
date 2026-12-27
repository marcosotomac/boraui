"use client";

import { useRef, useState } from "react";
import { AgentIcon } from "../../registry/boraui/agent-icon";
import { AiLogo } from "../../registry/boraui/ai-logo";
import { AppDock, type DockItem } from "../../registry/boraui/app-dock";
import { AppLogo, type AppName } from "../../registry/boraui/app-logo";
import { DateRange, type DateRangeValue } from "../../registry/boraui/date-range";
import { FileTree, type TreeItem } from "../../registry/boraui/file-tree";
import { GrainLogo } from "../../registry/boraui/grain-logo";
import { InboxPanes, type InboxMail } from "../../registry/boraui/inbox-panes";
import { ModelCompare, type ModelAnswer } from "../../registry/boraui/model-compare";
import { PersonMark } from "../../registry/boraui/person-mark";
import { PersonRecord } from "../../registry/boraui/person-record";
import { ReadingRail } from "../../registry/boraui/reading-rail";
import { ServerPanel, type Server } from "../../registry/boraui/server-panel";
import { TalkRooms, type TalkRoom } from "../../registry/boraui/talk-rooms";
import { TechLogo } from "../../registry/boraui/tech-logo";
import { toast } from "../../registry/boraui/toast";
import { WaitlistPage } from "../../registry/boraui/waitlist-page";
import { WelcomeSteps, type WelcomeStep } from "../../registry/boraui/welcome-steps";
import { issuePrint, ridePrint, windPrint } from "./interactive";
import { useLoop, wait, type Examples } from "./shared";

const app = (name: AppName, size = 20) => <AppLogo app={name} size={size} label={null} />;

const servers: Server[] = [
  { id: "github", name: "GitHub", logo: app("github", 22), place: "local", on: true, used: "Just now", pulse: [0.2, 0.5, 0.3, 0.8, 0.6, 0.9, 0.4, 1], tools: [{ name: "search_code", does: "Reads the repository", access: "allow" }, { name: "create_pull_request", does: "Opens it as a draft", access: "ask" }, { name: "merge_pull_request", does: "Changes the main branch", access: "off" }], calls: [{ id: "1", time: "9:41:08", tool: "search_code", about: "where is the invoice total rounded", took: "212 ms" }, { id: "2", time: "9:40:51", tool: "create_pull_request", about: "Round totals once, at the end", took: "640 ms" }, { id: "3", time: "9:38:20", tool: "search_code", about: "tests for currency", took: "188 ms" }] },
  { id: "linear", name: "Linear", logo: app("linear", 20), place: "remote", on: true, used: "4 min ago", pulse: [0.1, 0, 0.4, 0.2, 0.7, 0.3, 0.1, 0.5], tools: [{ name: "update_issue", does: "Moves and comments", access: "allow" }, { name: "delete_issue", does: "It can’t be undone", access: "off" }] },
  { id: "supabase", name: "Supabase", logo: <TechLogo tech="supabase" size={20} label={null} />, place: "remote", on: true, used: "12 min ago", pulse: [0.6, 0.7, 0.2, 0.1, 0.1, 0.4, 0.2, 0.1], tools: [{ name: "execute_sql", does: "Reads and writes data", access: "ask" }] },
  { id: "stripe", name: "Stripe", logo: app("stripe", 22), place: "remote", on: true, expired: true, tools: [{ name: "list_invoices", does: "Reads the last year", access: "allow" }, { name: "create_refund", does: "Moves real money", access: "ask" }] },
  { id: "postgres", name: "Postgres", logo: <TechLogo tech="postgresql" size={21} label={null} />, place: "local", on: false, tools: [{ name: "query", does: "Read only", access: "allow" }] },
];
function Servers() {
  const [list, setList] = useState(servers);
  const change = (id: string, next: Partial<Server>) => setList((now) => now.map((server) => (server.id === id ? { ...server, ...next } : server)));
  return (
    <ServerPanel servers={list} defaultOpen="github"
      onToggle={(id, on) => change(id, { on })}
      onAccess={(id, tool, access) => change(id, { tools: list.find((server) => server.id === id)!.tools.map((item) => (item.name === tool ? { ...item, access } : item)) })}
      onReconnect={async (id) => { await wait(900); change(id, { expired: false, used: "Just now", pulse: [0, 0, 0, 0, 0, 0, 0.2, 0.7] }); }}
      onAdd={async ({ name }) => { await wait(900); setList((now) => [...now, { id: `${name}-${now.length}`, name, logo: <AgentIcon name="tool" size={21} />, place: "remote", on: true, used: "Just now", tools: [] }]); }}
      onRemove={(id) => setList((now) => now.filter((server) => server.id !== id))} />
  );
}

const answers: ModelAnswer[] = [
  { id: "claude", name: "Claude", logo: <AiLogo brand="claude" size={18} label={null} />, took: "3.1 s", intro: "I’d keep the monthly price and change what it includes.", points: [{ topic: "keep", title: "Don’t touch the price now", text: "Half of your customers renewed in the last 60 days. A change would reach them too soon." }, { topic: "annual", title: "Offer a yearly plan", text: "Two months free. Stripe shows 1 in 5 already asks for it by email." }, { topic: "limits", title: "Move the limit to seats", text: "People hit the message limit on the 20th and wait. That looks like a fault, not like a plan." }, { topic: "grand", title: "Protect who was first", text: "Keep the old price for them, in writing." }] },
  { id: "openai", name: "ChatGPT", logo: <AiLogo brand="openai" size={18} label={null} />, took: "2.8 s", intro: "There is room to grow without losing people.", points: [{ topic: "annual", title: "Add an annual plan", text: "It brings cash forward and lowers cancellations in the first year." }, { topic: "tier", title: "Create a plan for teams", text: "Shared history and roles for $39 per person." }, { topic: "keep", title: "Leave the base price alone", text: "It is what your ads say today." }, { topic: "test", title: "Test it in one country", text: "Try it for four weeks before you tell everyone." }] },
  { id: "gemini", name: "Gemini", logo: <AiLogo brand="gemini" size={18} label={null} />, took: "1.9 s", intro: "The data points to usage, not to price.", points: [{ topic: "limits", title: "Rethink the message limit", text: "31% of cancellations come within a week of reaching it." }, { topic: "annual", title: "Give a reason to stay a year", text: "A yearly plan with 15% off is enough." }, { topic: "tax", title: "Show prices with tax", text: "In Europe the total changes at the last step and one in ten leaves there." }] },
];
function Compare() {
  const [question, setQuestion] = useState("Should we raise the price of the Pro plan this quarter?");
  const [list, setList] = useState(answers);
  return <ModelCompare question={question} answers={list} onContinue={(id) => void toast({ title: `Going on with ${list.find((item) => item.id === id)!.name}` })} onRemove={(id) => setList(list.filter((item) => item.id !== id))} onAsk={async (text) => { await wait(700); setQuestion(text); }} />;
}

const people = [
  { name: "Marta Quispe", role: "Head of operations at Andina Café", email: "marta@andinacafe.example", place: "Cusco, Peru", summary: "Marta buys for eleven cafés and decides alone up to $5,000. She tried the reports in November and asked for one more thing: orders by WhatsApp.", counts: [1, 0, 2, 3, 2, 5, 4, 6, 3, 7, 9, 12] },
  { name: "Tomás Herrera", role: "Founder of Norte Bikes", email: "tomas@nortebikes.example", place: "Santiago, Chile", summary: "Tomás runs a workshop of six people. He pays every month without a word and has never opened the yearly plan.", counts: [4, 4, 3, 2, 2, 1, 2, 1, 0, 1, 1, 2] },
];
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function Record() {
  const [at, setAt] = useState(0);
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [done, setDone] = useState<string[]>(["price"]);
  const [notes, setNotes] = useState("Prefers a call before nine. Her sister runs the shop in Arequipa.");
  const person = people[at], first = person.name.split(" ")[0];
  const fact = (id: string, value: string) => edits[`${at}-${id}`] ?? value;
  const turn = () => setAt((at + 1) % people.length);
  return (
    <PersonRecord name={person.name} role={person.role} summary={person.summary} position={`${at + 12} of 340`} onNext={turn} onPrevious={turn}
      facts={[{ id: "email", label: "Email", value: fact("email", person.email), logo: app("gmail", 16) }, { id: "phone", label: "WhatsApp", value: fact("phone", "+51 900 000 142"), logo: app("whatsapp", 17) }, { id: "place", label: "Lives in", value: fact("place", person.place) }, { id: "plan", label: "Pays with", value: fact("plan", "Pro, since March"), logo: app("stripe", 17) }]}
      onEdit={(id, value) => setEdits({ ...edits, [`${at}-${id}`]: value })}
      contact={person.counts.map((count, i) => ({ month: months[i], count }))}
      events={[{ id: "1", who: first, did: "answered the quote", when: "Today, 9:12", logo: app("gmail", 19) }, { id: "2", who: "Leo Vidal", did: "called her for 14 minutes", when: "Yesterday", logo: app("zoom", 19) }, { id: "3", who: first, did: "paid $1,280", when: "Dec 18", logo: app("stripe", 20) }, { id: "4", who: "Ana Torres", did: "sent the report of November", when: "Dec 2" }, { id: "5", who: first, did: "opened a question about orders", when: "Nov 28", logo: app("whatsapp", 20) }]}
      tasks={[{ id: "quote", text: "Send the quote for eleven cafés", due: "Friday", done: done.includes("quote") }, { id: "price", text: "Confirm the price with Ana", due: "Monday", done: done.includes("price") }]}
      onTask={(id, yes) => setDone(yes ? [...done, id] : done.filter((item) => item !== id))} notes={notes} onNotes={setNotes} onWrite={() => void toast({ title: `A message to ${first}` })} />
  );
}

const post: InboxMail[] = [
  { id: "1", from: "Marta Quispe", address: "marta@andinacafe.example", subject: "Eleven cafés, one invoice", time: "9:12", label: "clients", unread: true, body: ["We tried the reports with every café this month and they work for us.", "Can you send one quote for the eleven, with a single invoice? My accountant closes the year on Friday.", "Thank you, Marta"], files: [{ name: "cafes-and-seats.pdf", size: "184 KB" }] },
  { id: "2", from: "Stripe", address: "receipts@stripe.com", logo: app("stripe", 21), subject: "Your payout is on its way", time: "8:30", label: "money", unread: true, body: ["$4,210.00 will reach your bank on Tuesday.", "It covers 38 payments from December 15 to 21."] },
  { id: "3", from: "Leo Vidal", address: "leo@acme.example", subject: "Notes for release 3.2", time: "Yesterday", label: "team", starred: true, body: ["The draft is in Notion. Could you read the part about billing? I’m not sure we explain the refund well.", "Everything else is ready to go out on Monday."] },
  { id: "4", from: "GitHub", address: "notifications@github.com", logo: app("github", 21), subject: "Round totals once, at the end", time: "Yesterday", label: "team", body: ["All 14 checks passed. Two people approved it.", "It can be merged when you want."] },
  { id: "5", from: "Tomás Herrera", address: "tomas@nortebikes.example", subject: "A question about the yearly plan", time: "Dec 22", label: "clients", body: ["If I change to yearly in the middle of the month, do I lose the days I already paid?", "No hurry."] },
  { id: "6", from: "Carla Ruiz", address: "carla@acme.example", subject: "Photos of the new office", time: "Dec 21", label: "team", body: ["The light at five in the afternoon is something else. I left them in Drive."] },
  { id: "7", from: "Figma", address: "team@figma.com", logo: app("figma", 21), subject: "Ana left 3 comments", time: "Dec 20", label: "team", body: ["On Landing, version 5: “The second title says the same as the first. Can we lose it?”"] },
];
const labels = [{ id: "clients", name: "Clients", color: "#c4822a" }, { id: "team", name: "Team", color: "#2f6f8f" }, { id: "money", name: "Money", color: "#3f7a55" }];
function Mail() {
  const [mails, setMails] = useState(post);
  const change = (id: string, next: Partial<InboxMail>) => setMails((now) => now.map((mail) => (mail.id === id ? { ...mail, ...next } : mail)));
  return <InboxPanes mails={mails} labels={labels} onRead={(id) => change(id, { unread: false })} onStar={(id, starred) => change(id, { starred })} onReply={() => wait(700)}
    onArchive={(id) => { const before = mails; setMails((now) => now.filter((mail) => mail.id !== id)); toast({ title: "Archived", action: { label: "Undo", onClick: () => setMails((now) => before.filter((mail) => mail.id === id || now.some((item) => item.id === mail.id))) } }); }} />;
}

const steps: WelcomeStep[] = [
  { id: "role", row: "You are", title: "What do you do most days?", text: "So the first things you see are useful to you.", options: [{ id: "build", label: "I build things", note: "Code, products, tools", short: "Builder", icon: <AgentIcon name="tool" size={24} /> }, { id: "sell", label: "I talk to customers", note: "Sales and support", short: "Seller", icon: <AgentIcon name="handoff" size={24} /> }, { id: "design", label: "I design", note: "Screens, brands, words", short: "Designer", icon: <AgentIcon name="prompt" size={24} /> }, { id: "run", label: "I run the place", note: "A little of everything", short: "Captain", icon: <AgentIcon name="delegate" size={24} /> }] },
  { id: "apps", row: "You use", title: "Where does your work live?", text: "Choose the ones your agent may read.", many: true, options: (["slack", "gmail", "notion", "github", "stripe", "figma", "shopify", "linear"] as const).map((id) => ({ id, label: id === "github" ? "GitHub" : id[0].toUpperCase() + id.slice(1), icon: app(id, 21) })) },
  { id: "care", row: "Agent", title: "How much can it do alone?", options: [{ id: "ask", label: "Ask me always", note: "Nothing happens without your yes", short: "Asks", icon: <AgentIcon name="guard" size={24} /> }, { id: "small", label: "Small things alone", note: "It asks before it sends or pays", short: "Careful", icon: <AgentIcon name="approve" size={24} /> }, { id: "free", label: "Go ahead", note: "It tells you when it’s done", short: "Free", icon: <AgentIcon name="agent" size={24} /> }] },
];

const dock: DockItem[] = [
  { id: "claude", label: "Claude", icon: <AiLogo brand="claude" label={null} />, tile: "#f4f0e6" },
  { id: "gmail", label: "Gmail", icon: app("gmail") },
  { id: "slack", label: "Slack", icon: app("slack") },
  { id: "notion", label: "Notion", icon: app("notion") },
  { id: "figma", label: "Figma", icon: app("figma"), tile: "linear-gradient(#3a3a38, #1b1b1a)" },
  { id: "github", label: "GitHub", icon: <span style={{ color: "#fff" }}>{app("github")}</span>, tile: "linear-gradient(#3b3b39, #161615)" },
  { id: "whatsapp", label: "WhatsApp", icon: app("whatsapp") },
  { id: "google-drive", label: "Google Drive", icon: app("google-drive"), apart: true },
];
function Dock() {
  const [on, setOn] = useState(["claude", "slack", "github"]);
  return <div className="dock-stage"><AppDock size={50} items={dock.map((item) => ({ ...item, on: on.includes(item.id) }))} onOpen={(id) => { if (!on.includes(id)) setTimeout(() => setOn((now) => [...now, id]), 1250); }} /></div>;
}

function Dates() {
  const [range, setRange] = useState<DateRangeValue | null>({ from: "2026-12-09", to: "2026-12-18" });
  return <DateRange value={range} today="2026-12-26" onApply={(next) => { setRange(next); void toast({ title: `${next.from} to ${next.to}` }); }} />;
}

const parts = [
  { id: "rail-night", label: "The night it stopped", text: ["On March 3 at eleven at night, the import of a client in Trujillo stopped at 41%. Nobody noticed until eight. By then they had already opened the store, with yesterday’s prices.", "Nothing had failed. A supplier had changed the name of a column, and our job was waiting politely for an answer that would never come."] },
  { id: "rail-rule", label: "One rule for every job", text: ["We wrote a rule on the wall: a job may be slow, but it can’t be quiet.", "Since then, each one says out loud where it is, and what it needs when it stops.", "It sounds obvious. It took us four years and one bad morning to write it down, and two weeks to apply it to the thirty jobs we had."] },
  { id: "rail-agent", label: "What the agent does", text: ["The agent reads the file before the job. If a column has a new name and the values look the same, it proposes the change and goes on with the rest."] },
  { id: "rail-person", label: "Where a person decides", text: ["Prices are never changed alone. The agent leaves the question on the phone of whoever is on duty, with the old value, the new one and a single button.", "Most answers arrive in under four minutes. The longest took all night, and that was fine: the store opened with the right prices and one product hidden."] },
  { id: "rail-after", label: "Nine months later", text: ["We have had 212 stops. People found out about every one before their clients did.", "The column in Trujillo changed its name twice more. Nobody had to wake up."] },
];
function Article() {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div className="rail-stage" ref={box} tabIndex={0} role="region" aria-label="An article">
      <div>
        <ReadingRail within={box} sections={parts} />
        <article><h2>A job can be slow, but never quiet</h2>{parts.map((part) => <section key={part.id}><h3 id={part.id}>{part.label}</h3>{part.text.map((text) => <p key={text}>{text}</p>)}</section>)}</article>
      </div>
    </div>
  );
}

const talks: TalkRoom[] = [
  { id: "leo", name: "Leo Vidal", online: true, time: "11:20", messages: [{ id: "1", text: "Here are the three prints. Which one goes first?", time: "11:02", photos: [{ src: ridePrint, alt: "Sunday ride" }, { src: windPrint, alt: "The wind" }, { src: issuePrint, alt: "Issue three" }] }, { id: "2", from: "Leo Vidal", text: "The wind, no doubt.", time: "11:19" }, { id: "3", from: "Leo Vidal", text: "Can you send it to me in full size?", time: "11:20" }] },
  { id: "launch", name: "Launch crew", people: ["Ana Torres", "Diego Rojas", "Noa Klein"], unread: 2, time: "10:48", messages: [{ id: "1", from: "Ana Torres", text: "The page is ready. I only need the price in soles.", time: "10:30" }, { id: "2", from: "Diego Rojas", text: "S/ 149, with tax.", time: "10:41" }, { id: "3", from: "Diego Rojas", text: "I changed it in Stripe too", time: "10:48" }] },
  { id: "marta", name: "Marta Quispe", online: true, unread: 1, time: "9:12", messages: [{ id: "1", text: "Did the reports arrive this morning?", time: "8:55" }, { id: "2", from: "Marta Quispe", text: "All eleven. Thank you!", time: "9:12" }] },
  { id: "omar", name: "Omar Haddad", time: "Yesterday", messages: [{ id: "1", from: "Omar Haddad", text: "I land at six. Dinner?", time: "17:40" }, { id: "2", text: "Yes. The place on the corner", time: "17:52" }] },
  { id: "bikes", name: "Sunday rides", people: ["Tomás Herrera", "Carla Ruiz", "Iván Salas"], time: "Sat", messages: [{ id: "1", from: "Carla Ruiz", text: "We leave at seven from the bridge", time: "19:05" }] },
  { id: "julia", name: "Julia Moreau", time: "Fri", messages: [{ id: "1", from: "Julia Moreau", text: "I signed it. Have a good weekend", time: "16:20" }] },
];
const replies = ["Perfect, I’m on it.", "Give me five minutes.", "Ha, I was about to write the same."];
function Talks() {
  const [rooms, setRooms] = useState(talks);
  const turn = useRef(0);
  const change = (id: string, next: (room: TalkRoom) => Partial<TalkRoom>) => setRooms((now) => now.map((room) => (room.id === id ? { ...room, ...next(room) } : room)));
  function send(id: string, text: string) {
    const who = talks.find((room) => room.id === id)!, from = who.people?.[0] ?? who.name;
    change(id, (room) => ({ time: "Now", messages: [...room.messages, { id: `m${room.messages.length}`, text, time: "Now" }] }));
    const reply = replies[turn.current++ % replies.length];
    setTimeout(() => change(id, () => ({ typing: from })), 900);
    setTimeout(() => change(id, (room) => ({ typing: undefined, messages: [...room.messages, { id: `m${room.messages.length}`, from, text: reply, time: "Now" }] })), 2900);
  }
  return <TalkRooms rooms={rooms} onSend={send} onOpen={(id) => change(id, () => ({ unread: 0 }))} />;
}

const grain: [AppName, string][] = [["slack", "Slack"], ["figma", "Figma"], ["gmail", "Gmail"], ["shopify", "Shopify"], ["google-drive", "Google Drive"]];
const code = (tech: "react" | "typescript" | "nextjs" | "supabase") => <TechLogo tech={tech} size={17} label={null} />;
const project = (writing: string): TreeItem[] => {
  const file = (id: string, tech: Parameters<typeof code>[0], more: Partial<TreeItem> = {}): TreeItem => ({ id, name: id.split("/").at(-1)!, icon: code(tech), agent: writing === id ? "Writer" : undefined, ...more });
  return [
    { id: "app", name: "app", items: [
      { id: "app/pricing", name: "pricing", items: [file("app/pricing/page.tsx", "react", { added: 48, removed: 12 }), file("app/pricing/plans.ts", "typescript", { added: 9 })] },
      { id: "app/account", name: "account", items: [file("app/account/page.tsx", "react"), file("app/account/invoices.tsx", "react", { removed: 31 })] },
      file("app/layout.tsx", "react"),
    ] },
    { id: "data", name: "data", items: [file("data/schema.ts", "supabase", { added: 4 }), file("data/seed.ts", "typescript")] },
    file("next.config.ts", "nextjs"),
  ];
};
function Files() {
  const [open, setOpen] = useState("app/pricing/page.tsx");
  const [step] = useLoop([4200, 3600, 3900]);
  return <div style={{ width: "min(330px, 100%)", minHeight: 330 }}><FileTree items={project(["app/pricing/page.tsx", "app/pricing/plans.ts", "data/schema.ts"][step])} value={open} onOpen={setOpen} defaultOpen={["app", "app/pricing", "data"]} /></div>;
}

export const office: Examples = {
  "person-mark": [["One paper per name", <div className="row" style={{ gap: 14 }}>{["Marta Quispe", "Leo Vidal", "Ana Torres", "Tomás Herrera", "Carla Ruiz", "Iván Salas", "Lucía Prado", "Diego Rojas", "Noa Klein", "Omar Haddad", "Julia Moreau", "Kenji Mori"].map((name) => <PersonMark key={name} name={name} size={62} />)}</div>]],
  "grain-logo": [["Go through it, or press it", <GrainLogo every={5} shapes={grain.map(([id, label]) => ({ id, label, mark: app(id, 22) }))} />], ["Words too", <GrainLogo shapes={["bora", "wind", "calm"].map((id) => ({ id, label: id, mark: id }))} />]],
  "file-tree": [["Open a folder, or type a name", <Files />]],
  "app-dock": [["Walk over it", <Dock />]],
  "date-range": [["Press a day and pull", <Dates />]],
  "reading-rail": [["Scroll the text, or point at a line", <Article />]],
  "talk-rooms": [["Write to Leo, or open the photos", <Talks />]],
  "server-panel": [["Open one, or sign in to Stripe", <Servers />]],
  "model-compare": [["Point at an idea", <Compare />]],
  "person-record": [["Go through the tabs", <Record />]],
  "inbox-panes": [["Press J, K, E or S", <Mail />]],
  "welcome-steps": [["Choose and watch the board", <WelcomeSteps steps={steps} onDone={() => wait(500)} doneTitle="Your desk is ready" />]],
  "waitlist-page": [["Pass over the city, then join", <WaitlistPage brand={<strong style={{ fontSize: 18, fontWeight: 550, letterSpacing: "-0.03em" }}>Faro</strong>} title="The night desk for small teams" text="Faro answers your customers while you sleep, and leaves you a note with what matters." count={1247} onJoin={async () => { await wait(800); return 1248; }} />]],
};
