"use client";

import { useState, type ReactNode } from "react";
import { AiLogo } from "../../registry/boraui/ai-logo";
import { AppLogo, type AppName } from "../../registry/boraui/app-logo";
import { ChannelSidebar } from "../../registry/boraui/channel-sidebar";
import { ChatSidebar } from "../../registry/boraui/chat-sidebar";
import { DrillSidebar, type DrillGroup } from "../../registry/boraui/drill-sidebar";
import { PageSidebar, type SidePage } from "../../registry/boraui/page-sidebar";
import { PersonMark } from "../../registry/boraui/person-mark";
import { RailSidebar, type RailSection } from "../../registry/boraui/rail-sidebar";
import { SideFrame, SideToggle, useSideFrame } from "../../registry/boraui/side-frame";
import { SpaceSidebar, type Space, type SpaceTab } from "../../registry/boraui/space-sidebar";
import { Page } from "./page";
import type { Examples } from "./shared";
import "./sides.css";

/* Plain line icons, all on the same sixteen squares */
const lines = {
  home: "M2.5 7 8 2.5 13.5 7v6.5h-11ZM6.5 13.5v-4h3v4", inbox: "M2.5 9 4 3h8l1.5 6v4h-11ZM2.5 9h3l1 1.8h3l1-1.8h3", search: "M7 11.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM10.3 10.3l3.2 3.2", issue: "M8 13.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11ZM8 5.5V8l1.8 1.2", doc: "M4 2.5h5l3 3v8H4ZM9 2.5v3h3", pulse: "M2 8h2.5l2-4.5 3 9 2-4.5H14", cube: "m8 2.2 5 2.9v5.8l-5 2.9-5-2.9V5.1ZM3 5.1 8 8l5-2.9M8 8v5.8", target: "M8 13.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11ZM8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z", bolt: "M8.8 2 3.5 9H8l-.8 5L12.5 7H8Z", branch: "M5 5.5v5M5 5.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM5 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM11 6.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM11 6.5C11 9 8 8.5 5.8 10.7", more: "M3.5 8h.01M8 8h.01M12.5 8h.01", plus: "M8 3v10M3 8h10", people: "M6 8a2.3 2.3 0 1 0 0-4.6A2.3 2.3 0 0 0 6 8ZM1.8 13c.3-2.2 2-3.3 4.2-3.3s3.9 1.1 4.2 3.3M10.5 3.6a2.3 2.3 0 0 1 0 4.3M12 10c1.3.5 2 1.5 2.2 3", gear: "M2.5 5h6M12 5h1.5M2.5 11H4M7.5 11h6M10.2 6.7a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4ZM5.8 12.7a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4Z", trash: "M3 4.5h10M6 4.5v-2h4v2M4.3 4.5l.6 9h6.2l.6-9", write: "M12.5 8.5v5h-10v-10h5M6.5 9.5l.4-2L12 2.4l1.6 1.6-5.1 5.1Z", shelf: "M3 2.5h2.5v11H3ZM5.5 2.5H8v11H5.5ZM9.5 3.2l2.3-.6 2.5 10.2-2.3.6Z", folder: "M2 4h4.3l1.4 1.7H14V13H2Z", chat: "M2.5 3h11v8H8l-3 2.5V11H2.5Z", bell: "M4 11V7.2a4 4 0 0 1 8 0V11l1 1.2H3ZM6.8 14h2.4", clip: "M4 2.5h8v11L8 10.7l-4 2.8Z", table: "M2.5 3h11v10h-11ZM2.5 6.3h11M6.5 6.3V13", key: "M5.5 13a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM7.3 8.7 13 3M11 5l1.8 1.8", bucket: "M2.5 4c0-2 11-2 11 0s-11 2-11 0ZM2.5 4l1.3 8.5c.3 1.6 8.1 1.6 8.4 0L13.5 4", code: "M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5", chart: "M3 13.5V8M8 13.5v-11M13 13.5V6", book: "M3 3.5c2-1 3.5-.8 5 .5 1.5-1.3 3-1.5 5-.5v9c-2-1-3.5-.8-5 .5-1.5-1.3-3-1.5-5-.5ZM8 4v9", help: "M8 13.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11ZM6.5 6.3c.2-1.9 3-1.7 3 0C9.5 7.5 8 7.5 8 9M8 11h.01", star: "m8 2.3 1.7 3.6 3.9.5-2.9 2.7.8 3.9L8 11.1 4.5 13l.8-3.9-2.9-2.7 3.9-.5Z", clock: "M8 13.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11ZM8 5v3h2.5", send: "M8 13V3.5M4 7.3 8 3.3l4 4", filter: "M2.5 4.5h11M4.5 8h7M6.5 11.5h3",
};
const icon = (name: keyof typeof lines, size = 16) => <svg className="sd-icon" viewBox="0 0 16 16" width={size} height={size} aria-hidden="true"><path d={lines[name]} /></svg>;
const app = (name: AppName, size = 18) => <AppLogo app={name} size={size} label={null} />;
const Bar = ({ children }: { children: ReactNode }) => <header className="sd-bar"><SideToggle />{children}</header>;

const BarWhenShut = ({ children }: { children: ReactNode }) => { const { open } = useSideFrame(); return <header className="sd-bar" data-open={open || undefined}>{!open && <SideToggle />}{children}</header>; };

/* Rail: Vesper, where a product team keeps its work */
const vesper = <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M3 3h5l2 6 2-6h5l-5 14H8Z" /></svg>;
const vesperPlaces = [{ id: "home", label: "Home", icon: icon("home") }, { id: "inbox", label: "Inbox", icon: icon("inbox"), news: true }, { id: "reviews", label: "Reviews", icon: icon("branch") }, { id: "search", label: "Search", icon: icon("search") }];
const vesperSections: Record<string, RailSection[]> = {
  home: [
    { items: [{ id: "My issues", label: "My issues", icon: icon("issue"), count: 7 }, { id: "Documents", label: "Documents", icon: icon("doc") }, { id: "Pulse", label: "Pulse", icon: icon("pulse") }] },
    { title: "Favorites", items: [{ id: "Offline receipts", label: "Offline receipts", icon: icon("cube") }, { id: "Release notes", label: "Release notes", icon: icon("doc") }] },
    { title: "Workspace", items: [{ id: "Initiatives", label: "Initiatives", icon: icon("target") }, { id: "Projects", label: "Projects", icon: icon("cube") }, { id: "Automations", label: "Automations", icon: icon("bolt") }] },
    { title: "Your teams", items: [{ id: "Payments", label: "Payments", icon: icon("people"), items: [{ id: "Payments issues", label: "Issues", icon: icon("issue"), count: 23 }, { id: "Payments projects", label: "Projects", icon: icon("cube") }] }, { id: "Mobile", label: "Mobile", icon: icon("people"), items: [{ id: "Mobile issues", label: "Issues", icon: icon("issue"), count: 9 }] }] },
  ],
  inbox: [{ title: "Today", items: [{ id: "Ana mentioned you", label: "Ana mentioned you", icon: icon("chat") }, { id: "VES-214 is blocked", label: "VES-214 is blocked", icon: icon("issue") }] }, { title: "Yesterday", items: [{ id: "Weekly report is ready", label: "Weekly report is ready", icon: icon("doc") }] }],
  reviews: [{ title: "Waiting for you", items: [{ id: "Retry a failed receipt", label: "Retry a failed receipt", icon: icon("branch") }, { id: "Split the queue in two", label: "Split the queue in two", icon: icon("branch") }] }, { title: "Yours", items: [{ id: "Smaller sync payload", label: "Smaller sync payload", icon: icon("branch") }] }],
  search: [{ title: "Saved", items: [{ id: "Urgent and open", label: "Urgent and open", icon: icon("search") }, { id: "Nobody assigned", label: "Nobody assigned", icon: icon("search") }] }],
};
const issues = [["VES-214", "Receipts wait when the tunnel starts", "In progress", "Ana Ruiz"], ["VES-209", "Say why a fare changed", "In progress", "Leo Vidal"], ["VES-203", "Totals round twice in Chile", "Todo", "Iris Kol"], ["VES-198", "Send the receipt again from the trip", "Todo", "Leo Vidal"], ["VES-187", "Smaller sync payload", "In review", "Tom Hale"], ["VES-181", "Read a receipt with VoiceOver", "Done", "Iris Kol"]];
function Vesper() {
  const [place, setPlace] = useState("home"), [value, setValue] = useState("Offline receipts");
  return <Page look="vesperside" name="Vesper"><RailSidebar brand={vesper} places={vesperPlaces} place={place} onPlace={setPlace} foot={<PersonMark name="Leo Vidal" size={24} label={null} />} title={vesperPlaces.find((one) => one.id === place)!.label} actions={<><button type="button" aria-label="Options">{icon("more")}</button><button type="button" aria-label="New issue">{icon("plus")}</button></>} sections={vesperSections[place]} value={value} onChange={setValue}>
    <Bar><b role="status">{value}</b></Bar>
    <div className="sd-issues"><ul>{issues.map(([id, title, state, who]) => <li key={id}><small>{id}</small><b>{title}</b><span>{state}</span><PersonMark name={who} size={20} label={null} /></li>)}</ul></div>
  </RailSidebar></Page>;
}

/* Pages: a studio that keeps everything written down */
const studio: { title: string; pages: SidePage[] }[] = [
  { title: "Favorites", pages: [{ id: "f-week", name: "This week", icon: "📌" }] },
  { title: "Shared", pages: [{ id: "hand", name: "Handbook", icon: "📗", pages: [{ id: "first", name: "Your first week" }, { id: "trips", name: "Trips and expenses" }, { id: "hire", name: "How we hire", pages: [{ id: "questions", name: "Questions we ask" }] }] }, { id: "road", name: "Roadmap", icon: "🗺️", pages: [{ id: "q1", name: "January to March" }] }, { id: "notes", name: "Meeting notes", icon: "📝" }] },
  { title: "Private", pages: [{ id: "read", name: "Reading list", icon: "📚" }, { id: "drafts", name: "Drafts" }] },
];
function Studio() {
  const [page, setPage] = useState<SidePage>({ id: "hand", name: "Handbook", icon: "📗" });
  return <Page look="studio" name="Osprey Studio"><PageSidebar name="Osprey Studio" mark={<span className="sd-osprey">O</span>} shortcuts={[{ label: "Search", icon: icon("search") }, { label: "Home", icon: icon("home") }, { label: "Inbox", icon: icon("inbox"), count: 2 }]} shelves={studio} value={page.id} onChange={setPage} onEdit={setPage} defaultOpen={["hand"]} foot={[{ label: "Settings", icon: icon("gear") }, { label: "Trash", icon: icon("trash") }]}>
    <Bar><span role="status">{page.icon} {page.name}</span></Bar>
    <article className="sd-doc">{page.icon && <i>{page.icon}</i>}<h3>{page.name}</h3>{page.id.startsWith("new-") ? <p className="sd-soft">Start writing.</p> : <><p>Everything here was written by the person who does the work. If you find something that is no longer true, change it and say so in the channel.</p><h4>Before you start</h4><ul><li><input type="checkbox" defaultChecked aria-label="Read the first week" />Read the first week, it takes ten minutes</li><li><input type="checkbox" aria-label="Ask for the keys" />Ask Iris for the keys of the studio</li><li><input type="checkbox" aria-label="Pick a desk" />Pick a desk, any of them</li></ul></>}</article>
  </PageSidebar></Page>;
}

/* Chat */
const talks = [["plan", "Plan a week in Patagonia", "Today"], ["sql", "Why this query is slow", "Today"], ["letter", "Letter to the landlord", "Today"], ["bread", "Sourdough that does not rise", "Yesterday"], ["swift", "Swift actors, explained", "Yesterday"], ["name", "Names for a small bakery", "Previous 7 days"], ["tax", "Invoices from two countries", "Previous 7 days"], ["bike", "Which bike for the city", "Previous 7 days"]].map(([id, title, when]) => ({ id, title, when }));
function Talk() {
  const [chat, setChat] = useState<string>(), [names, setNames] = useState(talks), [text, setText] = useState(""), here = names.find((one) => one.id === chat);
  return <Page look="talk" name="Chat"><ChatSidebar brand={<AiLogo brand="claude" size={22} label={null} />} start={{ label: "New chat", icon: icon("write", 18), onPress: () => setChat(undefined) }} places={[{ label: "Search chats", icon: icon("search", 18) }, { label: "Library", icon: icon("shelf", 18) }, { label: "Projects", icon: icon("folder", 18) }]} chats={talks} value={chat} onChange={setChat} onEdit={(next) => setNames(next)} account={{ name: "Leo Vidal", note: "Free", picture: <PersonMark name="Leo Vidal" size={26} label={null} /> }}>
    <div className="sd-talk"><h3 role="status">{here?.title ?? "What are you working on?"}</h3><form onSubmit={(event) => { event.preventDefault(); setText(""); }}><input aria-label="Message" placeholder="Ask anything" value={text} onChange={(event) => setText(event.target.value)} /><div><span><AiLogo brand="claude" size={15} label={null} />Claude</span><button type="submit" aria-label="Send" disabled={!text.trim()}>{icon("send")}</button></div></form></div>
  </ChatSidebar></Page>;
}

/* Channels: a coffee company */
const face = (name: string) => <PersonMark name={name} size={20} label={null} />;
const rooms = [
  { title: "Channels", onAdd: () => {}, rooms: [{ id: "announcements", name: "announcements", unread: true }, { id: "roasting", name: "roasting" }, { id: "launch-january", name: "launch-january", mentions: 3 }, { id: "suppliers", name: "suppliers", locked: true }, { id: "design", name: "design", unread: true }, { id: "random", name: "random", muted: true, unread: true }] },
  { title: "Direct messages", onAdd: () => {}, rooms: [{ id: "Ana Ruiz", name: "Ana Ruiz", picture: face("Ana Ruiz"), here: true, mentions: 1 }, { id: "Tom Hale", name: "Tom Hale", picture: face("Tom Hale"), doing: "🌴" }, { id: "Iris Kol", name: "Iris Kol", picture: face("Iris Kol"), here: true }, { id: "Noor Said", name: "Noor Said", picture: face("Noor Said") }] },
  { title: "Apps", rooms: [{ id: "GitHub", name: "GitHub", picture: app("github"), here: true, unread: true }, { id: "Google Calendar", name: "Google Calendar", picture: app("google-calendar"), here: true }, { id: "Linear", name: "Linear", picture: app("linear"), here: true, mentions: 2 }] },
];
type Said = [who: string, when: string, what: string];
const roast: Said[] = [["Ana Ruiz", "9:12", "The second roast is out and it is much better. Less smoke, more plum."], ["Tom Hale", "9:15", "I can taste it at eleven. Who else is coming?"], ["Iris Kol", "9:21", "Me. I will bring the labels, the printer sent them this morning."], ["Ana Ruiz", "9:24", "Perfect. Then we decide the name today."]];
const talk: Record<string, Said[]> = {
  roasting: roast,
  announcements: [["Noor Said", "8:40", "The shop closes at three on the 31st. Nobody has to come in on the 1st."]],
  "launch-january": [["Iris Kol", "10:02", "Leo, can you read the label before noon? The printer waits for us."], ["Tom Hale", "10:06", "And the price. It still says last year."], ["Iris Kol", "10:11", "Photographs are tomorrow at nine, with daylight."]],
  suppliers: [["Noor Said", "Yesterday", "The new sacks arrive on Tuesday, forty of them."]],
  design: [["Iris Kol", "9:48", "Third version of the bag. The brown is finally right."]],
  random: [["Tom Hale", "Yesterday", "Who left a surfboard in the storeroom?"]],
  "Ana Ruiz": [["Ana Ruiz", "10:20", "Do you have ten minutes before the tasting?"]],
  "Tom Hale": [["Tom Hale", "Yesterday", "Back on the 5th. Call me if the grinder stops again."]],
  "Iris Kol": [["Iris Kol", "Monday", "Thank you for the photographs!"]],
};
const bots: Record<string, [string, string]> = { GitHub: ["8:15", "storefront: “Retry a failed receipt” was merged."], "Google Calendar": ["8:00", "Tasting at 11:00, second floor."], Linear: ["9:30", "Ana gave you two issues in Launch."] };
function Coffee() {
  const [place, setPlace] = useState("home"), [room, setRoom] = useState("roasting"), channel = rooms[0].rooms.some((one) => one.id === room);
  return <Page look="coffee" name="Pampa Coffee" height={640}><ChannelSidebar name="Pampa Coffee" brand={<span className="sd-pampa">P</span>} actions={<><button type="button" aria-label="Filter">{icon("filter", 18)}</button><button type="button" aria-label="New message">{icon("write", 18)}</button></>} places={[{ id: "home", label: "Home", icon: icon("home", 20) }, { id: "dms", label: "DMs", icon: icon("chat", 20), count: 1 }, { id: "activity", label: "Activity", icon: icon("bell", 20) }, { id: "later", label: "Later", icon: icon("clip", 20) }]} place={place} onPlace={setPlace} foot={<PersonMark name="Leo Vidal" size={34} label={null} />} shortcuts={[{ id: "Threads", label: "Threads", icon: icon("chat") }, { id: "Drafts", label: "Drafts", icon: icon("send"), count: 1 }]} shelves={rooms} value={room} onChange={setRoom}>
    <Bar><b role="status">{channel ? `# ${room}` : room}</b></Bar>
    <ul className="sd-said">{bots[room] && <li>{app(room === "GitHub" ? "github" : room === "Linear" ? "linear" : "google-calendar", 36)}<p><b>{room}</b><small>{bots[room][0]}</small><br />{bots[room][1]}</p></li>}{(talk[room] ?? []).map(([who, when, what]) => <li key={what}><PersonMark name={who} size={36} label={null} /><p><b>{who}</b><small>{when}</small><br />{what}</p></li>)}{!talk[room] && !bots[room] && <li><p>{room === "Noor Said" ? "This is where your messages with Noor Said begin." : "Nothing new here."}</p></li>}</ul>
  </ChannelSidebar></Page>;
}

/* Drill: the console of a database */
const consoleGroups: DrillGroup[] = [
  { items: [{ id: "Overview", label: "Overview", icon: icon("home") }, { id: "Usage", label: "Usage", icon: icon("chart") }] },
  { title: "Build", items: [
    { id: "database", label: "Database", icon: icon("table"), groups: [{ title: "Data", items: [{ id: "Tables", label: "Tables", note: "14" }, { id: "Views", label: "Views", note: "3" }, { id: "Indexes", label: "Indexes" }] }, { title: "Access", items: [{ id: "Roles", label: "Roles" }, { id: "Policies", label: "Policies" }] }, { title: "Care", items: [{ id: "Backups", label: "Backups" }, { id: "Migrations", label: "Migrations" }] }] },
    { id: "auth", label: "Sign in", icon: icon("key"), groups: [{ title: "People", items: [{ id: "Users", label: "Users", note: "1,204" }, { id: "Sessions", label: "Sessions" }] }, { title: "Settings", items: [{ id: "providers", label: "Providers", groups: [{ items: [{ id: "Google", label: "Google" }, { id: "GitHub", label: "GitHub" }, { id: "Email", label: "Email" }] }] }, { id: "Rate limits", label: "Rate limits" }] }] },
    { id: "files", label: "Storage", icon: icon("bucket"), groups: [{ items: [{ id: "Buckets", label: "Buckets", note: "5" }, { id: "Upload rules", label: "Upload rules" }] }] },
    { id: "Functions", label: "Functions", icon: icon("code") },
  ] },
  { title: "Watch", items: [{ id: "Logs", label: "Logs", icon: icon("doc") }, { id: "Alerts", label: "Alerts", icon: icon("bell"), note: "2" }] },
];
const tables: [string, string, string, string][] = [["orders", "48,210", "22 MB", "2 min ago"], ["order_lines", "131,904", "41 MB", "2 min ago"], ["customers", "9,377", "4 MB", "18 min ago"], ["coupons", "212", "96 kB", "Yesterday"], ["returns", "1,066", "1 MB", "Yesterday"]];
function Console() {
  const [value, setValue] = useState("Overview");
  return <Page look="console" name="Tern"><DrillSidebar brand={<><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path fill="#1f8a5b" d="M2 5h16v4h-6v8H8V9H2Z" /></svg>Tern</>} find="Find a page" groups={consoleGroups} value={value} onChange={setValue} foot={[{ id: "Documentation", label: "Documentation", icon: icon("book") }, { id: "Help", label: "Help", icon: icon("help") }]}>
    <Bar><span>storefront</span><span aria-hidden="true">/</span><b role="status">{value}</b></Bar>
    <div className="sd-table"><h3>Largest tables</h3><table><thead><tr><th>Name</th><th>Rows</th><th>Size</th><th>Last write</th></tr></thead><tbody>{tables.map(([name, ...rest]) => <tr key={name}><td>{name}</td>{rest.map((one, i) => <td key={i}>{one}</td>)}</tr>)}</tbody></table></div>
  </DrillSidebar></Page>;
}

/* Spaces: a browser with its tabs on the side */
const tab = (name: AppName, title: string, address: string): SpaceTab => ({ id: title, title, icon: app(name), address });
const favorites = [tab("gmail", "Gmail", "mail.google.com"), tab("google-calendar", "Google Calendar", "calendar.google.com"), tab("notion", "Notion", "notion.so"), tab("figma", "Figma", "figma.com")].map((one, i) => ({ ...one, icon: app((["gmail", "google-calendar", "notion", "figma"] as const)[i], 20) }));
const spaces: Space[] = [
  { id: "work", name: "Work", icon: icon("folder"), color: "#cfdbd3", dark: "#27352d", pinned: [tab("linear", "Payments, this cycle", "linear.app"), tab("github", "storefront", "github.com")], today: [tab("github", "Retry a failed receipt", "github.com"), tab("google-drive", "Budget for January", "drive.google.com"), tab("stripe", "Payouts", "dashboard.stripe.com")] },
  { id: "home", name: "Home", icon: icon("home"), color: "#ecd5c5", dark: "#3f2f26", pinned: [tab("whatsapp", "WhatsApp", "web.whatsapp.com"), tab("youtube", "Bread, slowly", "youtube.com")], today: [tab("google-sheets", "Who pays what", "docs.google.com"), tab("instagram", "A cabin in Puelo", "instagram.com")] },
  { id: "study", name: "Study", icon: icon("book"), color: "#d5d3e2", dark: "#302e3e", pinned: [tab("notion", "Class notes", "notion.so")], today: [tab("youtube", "Lecture 4", "youtube.com"), tab("google-drive", "Thesis, third draft", "drive.google.com")] },
];
function Browser() {
  const [open, setOpen] = useState<SpaceTab>(spaces[0].pinned[0]);
  return <Page look="browser" name="Browser"><SpaceSidebar favorites={favorites} spaces={spaces} value={open.id} onChange={setOpen}>
    <BarWhenShut><small>{open.address}</small></BarWhenShut><div className="sd-tab"><i>{open.icon}</i><h3 role="status">{open.title}</h3></div>
  </SpaceSidebar></Page>;
}

/* The frame alone */
const files = ["Contract.pdf", "Floor plan.pdf", "Photographs", "Quote, second version.pdf", "Letters"];
function Plain() {
  const [file, setFile] = useState(files[0]);
  return <Page look="plain" name="Files"><SideFrame label="Files" side={<div className="sd-files"><b>Files</b><ul>{files.map((one) => <li key={one}><button type="button" aria-current={one === file ? "page" : undefined} onClick={() => setFile(one)}>{icon(one.includes(".") ? "doc" : "folder")}<span>{one}</span></button></li>)}</ul></div>}>
    <Bar><b role="status">{file}</b></Bar><div className="sd-hint"><p>Drag the edge to make the side wider. Take it far enough and it folds.</p><p>When it is folded, rest the pointer on the left edge to look inside, or press <kbd>⌘</kbd> <kbd>{"\\"}</kbd> to bring it back.</p><p>Here the side comes over the page. Open it with the button above, and it leaves when you choose.</p></div>
  </SideFrame></Page>;
}

export const sides: Examples = {
  "rail-sidebar": [["Change the place, fold a team", <Vesper />]],
  "page-sidebar": [["Open a page, or add one inside", <Studio />]],
  "chat-sidebar": [["Close it, then rename or pin a chat", <Talk />]],
  "channel-sidebar": [["Fold the channels: what you have not read stays", <Coffee />]],
  "drill-sidebar": [["Go into Database, or search for Google", <Console />]],
  "space-sidebar": [["Swipe the tabs to change the space", <Browser />]],
  "side-frame": [["Drag the edge, or fold it and look inside", <Plain />]],
};
